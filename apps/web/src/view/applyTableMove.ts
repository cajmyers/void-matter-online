import { axialKey, rotateEdges } from "../components/hex/hexGeometry";
import { gatesForBoardHex } from "../fixtures/board/boardLayout4Seat";
import { playerShips } from "@void-matter/content";
import type { Decision } from "./decision";
import { ownerGalleryAssetCardsById } from "../fixtures/sectorAssetCards";
import type { GameView } from "./gameView";
import { baseGatesForMapTile } from "./baseGatesForMapTile";
import { deriveFleetShipStats } from "./fleetShipStats";
import { legalMap6RotationSteps } from "./legalTileOrientations";
import { moveEntryEdgeOnDestination } from "./moveEntryEdge";
import type { MapHexView, MapTileView } from "./mapView";
import type { TablePromptView } from "./tablePromptView";
import { recordTableDecision } from "./recordTableDecision";
import type { ActionTokenKind } from "../components/game/resources";
import { exhaustTokenAfterAction } from "./applyTableActionTokens";
import { fieldsFromActionPrompt } from "./promptActionToken";

function moveShipInView(view: GameView, shipInstanceId: string, q: number, r: number): GameView {
  return {
    ...view,
    ships: view.ships.map((ship) =>
      ship.instanceId === shipInstanceId ? { ...ship, q, r } : ship,
    ),
    viewerFleet: {
      ...view.viewerFleet,
      ships: view.viewerFleet.ships.map((ship) =>
        ship.instanceId === shipInstanceId
          ? { ...ship, mapPosition: { ...ship.mapPosition, q, r } }
          : ship,
      ),
    },
  };
}

function updateMapHex(view: GameView, q: number, r: number, tile: MapTileView, gates: MapHexView["gates"]): GameView {
  return {
    ...view,
    map: view.map.map((hex) =>
      hex.q === q && hex.r === r ? { ...hex, tile, gates } : hex,
    ),
  };
}

function rotationOptionLabel(steps: number): string {
  return steps === 0 ? "As printed" : `Rotate ${steps} step${steps === 1 ? "" : "s"}`;
}

export interface ConfirmMoveResult {
  readonly view: GameView;
  readonly nextPrompt: TablePromptView | null;
  /** Hidden reveal on this commit (`UX-2`): clear undo chain, not lock undo for the turn. */
  readonly breaksUndoChain: boolean;
}

export function confirmTableMoveDestination(
  view: GameView,
  prompt: Extract<TablePromptView, { kind: "moveDestination" }>,
  dest: { readonly q: number; readonly r: number },
  resolveHiddenTile: (q: number, r: number) => MapTileView | undefined,
): ConfirmMoveResult {
  const ship = view.viewerFleet.ships.find((row) => row.instanceId === prompt.shipInstanceId);
  if (!ship || prompt.moveBlocked) {
    return { view, nextPrompt: null, breaksUndoChain: false };
  }

  const catalogue = playerShips.find((row) => row.id === ship.shipCatalogueId);
  const stats = catalogue
    ? deriveFleetShipStats(catalogue, ship, ownerGalleryAssetCardsById)
    : { speed: 0 };
  const entryEdge = moveEntryEdgeOnDestination(view.map, ship.mapPosition, dest, stats.speed);

  const moved = moveShipInView(view, prompt.shipInstanceId, dest.q, dest.r);
  const destHex = view.map.find((hex) => hex.q === dest.q && hex.r === dest.r);
  const wasFaceDown = destHex?.tile.kind === "faceDown";

  recordTableDecision({
    promptId: prompt.promptId,
    payload: {
      kind: "moveConfirm",
      shipInstanceId: prompt.shipInstanceId,
      destQ: dest.q,
      destR: dest.r,
    },
  });

  if (!wasFaceDown) {
    return {
      view: exhaustTokenAfterAction(moved, prompt.shipInstanceId, "move", prompt.officerCrewCatalogueId),
      nextPrompt: null,
      breaksUndoChain: false,
    };
  }

  const revealed = resolveHiddenTile(dest.q, dest.r);
  if (!revealed || revealed.kind === "faceDown") {
    return {
      view: exhaustTokenAfterAction(moved, prompt.shipInstanceId, "move", prompt.officerCrewCatalogueId),
      nextPrompt: null,
      breaksUndoChain: false,
    };
  }

  const breaksUndoChain = true;

  const baseGates = baseGatesForMapTile(revealed);
  if (!baseGates || !entryEdge) {
    const gates = gatesForBoardHex(dest.q, dest.r, [...baseGates ?? []]);
    return {
      view: exhaustTokenAfterAction(
        updateMapHex(moved, dest.q, dest.r, revealed, gates),
        prompt.shipInstanceId,
        "move",
        prompt.officerCrewCatalogueId,
      ),
      nextPrompt: null,
      breaksUndoChain,
    };
  }

  const rotationSteps = legalMap6RotationSteps(baseGates, entryEdge);
  const defaultSteps = rotationSteps[0] ?? 0;
  const gates = gatesForBoardHex(dest.q, dest.r, rotateEdges(baseGates, defaultSteps));
  const withReveal = updateMapHex(moved, dest.q, dest.r, revealed, gates);

  const orientPrompt: TablePromptView = {
    kind: "orientTile",
    promptId: `${prompt.promptId}-orient`,
    shipInstanceId: prompt.shipInstanceId,
    shipName: prompt.shipName,
    originQ: ship.mapPosition.q,
    originR: ship.mapPosition.r,
    hexQ: dest.q,
    hexR: dest.r,
    entryEdge,
    tile: revealed,
    rotationSteps,
    selectedRotationSteps: defaultSteps,
    ...fieldsFromActionPrompt(prompt),
  };
  return { view: withReveal, nextPrompt: orientPrompt, breaksUndoChain };
}

export function previewOrientRotationOnMap(
  view: GameView,
  prompt: Extract<TablePromptView, { kind: "orientTile" }>,
  rotationSteps: number,
): GameView {
  const baseGates = baseGatesForMapTile(prompt.tile);
  if (!baseGates) {
    return view;
  }
  const gates = gatesForBoardHex(prompt.hexQ, prompt.hexR, rotateEdges(baseGates, rotationSteps));
  return updateMapHex(view, prompt.hexQ, prompt.hexR, prompt.tile, gates);
}

export function cancelTableOrientTile(
  view: GameView,
  prompt: Extract<TablePromptView, { kind: "orientTile" }>,
): GameView {
  const movedBack = moveShipInView(view, prompt.shipInstanceId, prompt.originQ, prompt.originR);
  return updateMapHex(movedBack, prompt.hexQ, prompt.hexR, { kind: "faceDown" }, gatesForBoardHex(prompt.hexQ, prompt.hexR, []));
}

export function confirmTableOrientTile(
  view: GameView,
  prompt: Extract<TablePromptView, { kind: "orientTile" }>,
  rotationSteps: number,
): GameView {
  const baseGates = baseGatesForMapTile(prompt.tile);
  if (!baseGates) {
    return exhaustTokenAfterAction(view, prompt.shipInstanceId, "move", prompt.officerCrewCatalogueId);
  }
  const gates = gatesForBoardHex(prompt.hexQ, prompt.hexR, rotateEdges(baseGates, rotationSteps));
  const updated = updateMapHex(view, prompt.hexQ, prompt.hexR, prompt.tile, gates);
  recordTableDecision({
    promptId: prompt.promptId,
    payload: {
      kind: "orientTile",
      shipInstanceId: prompt.shipInstanceId,
      hexKey: axialKey(prompt.hexQ, prompt.hexR),
      rotationSteps,
    },
  });
  const tokenKind: ActionTokenKind = prompt.exhaustTacticalOnConfirm ? "tactical" : "move";
  return exhaustTokenAfterAction(updated, prompt.shipInstanceId, tokenKind, prompt.officerCrewCatalogueId);
}

export function orientTilePromptHeadline(tile: MapTileView): string {
  if (tile.kind === "planet") {
    return `Orient ${tile.planetName}`;
  }
  if (tile.kind === "anomaly") {
    return `Orient ${tile.anomalyName}`;
  }
  return "Orient revealed tile";
}

export function orientRotationOptions(
  rotationSteps: readonly number[],
): readonly { readonly steps: number; readonly label: string }[] {
  return rotationSteps.map((steps) => ({ steps, label: rotationOptionLabel(steps) }));
}