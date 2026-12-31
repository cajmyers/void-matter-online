import { playerShips } from "@void-matter/content";
import { axialKey, rotateEdges } from "../components/hex/hexGeometry";
import { gatesForBoardHex } from "../fixtures/board/boardLayout4Seat";
import type { SeatNumber } from "../components/game/resources";
import { ownerGalleryAssetCardsById } from "../fixtures/sectorAssetCards";
import type { GameView } from "./gameView";
import { baseGatesForMapTile } from "./baseGatesForMapTile";
import type { FleetShipView } from "./fleetView";
import { deriveFleetShipStats } from "./fleetShipStats";
import { legalMap6RotationSteps } from "./legalTileOrientations";
import { moveEntryEdgeOnDestination } from "./moveEntryEdge";
import type { MapHexView, MapTileView, ShipOnMapView } from "./mapView";
import { recordTableDecision } from "./recordTableDecision";
import { reachableMoveHexKeys } from "./reachableMoveHexes";
import type { TablePromptView } from "./tablePromptView";
import { exhaustTokenAfterAction } from "./applyTableActionTokens";
import { fieldsFromActionPrompt } from "./promptActionToken";

const beamProjectorKind = "Beam Projector";

export function opposingShipsAtHex(
  ships: readonly ShipOnMapView[],
  q: number,
  r: number,
  viewerSeat: SeatNumber,
): readonly ShipOnMapView[] {
  return ships.filter(
    (ship) =>
      ship.q === q &&
      ship.r === r &&
      (ship.seat !== viewerSeat || ship.enemyFactionId !== undefined),
  );
}

export function shipHasBeamProjector(ship: FleetShipView): boolean {
  return ship.installedComponentIds.includes("beam-projector");
}

export function exhaustFleetTacticalToken(view: GameView): GameView {
  return {
    ...view,
    viewerFleet: {
      ...view.viewerFleet,
      generalActionTokens: view.viewerFleet.generalActionTokens.map((token) =>
        token.kind === "tactical" ? { ...token, exhausted: true } : token,
      ),
    },
  };
}

/** One adjacent gated step (`design-decisions.md` Evade). */
export function evadeDestinationHexKeys(
  map: readonly MapHexView[],
  origin: { readonly q: number; readonly r: number },
): readonly string[] {
  return reachableMoveHexKeys(map, origin, 1);
}

function moveShipOnView(
  view: GameView,
  shipInstanceId: string,
  q: number,
  r: number,
  pinned: boolean,
): GameView {
  return {
    ...view,
    ships: view.ships.map((ship) =>
      ship.instanceId === shipInstanceId ? { ...ship, q, r, pinned } : ship,
    ),
    viewerFleet: {
      ...view.viewerFleet,
      ships: view.viewerFleet.ships.map((ship) =>
        ship.instanceId === shipInstanceId
          ? { ...ship, mapPosition: { q, r }, pinned }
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

/** Fixture slice: one failed contest per opposing ship with higher map Speed stat. */
export function evadeContestFailures(
  ship: FleetShipView,
  opposing: readonly ShipOnMapView[],
): number {
  const catalogue = playerShips.find((row) => row.id === ship.shipCatalogueId);
  const stats = catalogue
    ? deriveFleetShipStats(catalogue, ship, ownerGalleryAssetCardsById)
    : { speed: 0 };
  let failures = 0;
  /** Fixture: opposing map ships use nominal Speed 2 until enemy stats link from content. */
  const opposingNominalSpeed = 2;
  for (const _row of opposing) {
    if (opposingNominalSpeed > stats.speed) {
      failures += 1;
    }
  }
  return failures;
}

export function buildEvadeDestinationPrompt(
  view: GameView,
  ship: FleetShipView,
  promptId: string,
): TablePromptView {
  const keys = evadeDestinationHexKeys(view.map, ship.mapPosition);
  return {
    kind: "evadeDestination",
    promptId,
    shipInstanceId: ship.instanceId,
    shipName: ship.displayName,
    destinationHexKeys: keys,
  };
}

export function buildTacticalRepairPrompt(
  ship: FleetShipView,
  promptId: string,
): TablePromptView | null {
  if (ship.damage <= 0) {
    return null;
  }
  return {
    kind: "tacticalRepairConfirm",
    promptId,
    shipInstanceId: ship.instanceId,
    shipName: ship.displayName,
    damage: ship.damage,
  };
}

export interface ConfirmEvadeResult {
  readonly view: GameView;
  readonly nextPrompt: TablePromptView | null;
  readonly breaksUndoChain: boolean;
}

export function confirmTableEvade(
  view: GameView,
  prompt: Extract<TablePromptView, { kind: "evadeDestination" }>,
  dest: { readonly q: number; readonly r: number },
  resolveHiddenTile: (q: number, r: number) => MapTileView | undefined,
): ConfirmEvadeResult {
  const ship = view.viewerFleet.ships.find((row) => row.instanceId === prompt.shipInstanceId);
  if (!ship) {
    return { view, nextPrompt: null, breaksUndoChain: false };
  }
  const destKey = axialKey(dest.q, dest.r);
  if (!evadeDestinationHexKeys(view.map, ship.mapPosition).includes(destKey)) {
    return { view, nextPrompt: null, breaksUndoChain: false };
  }

  /** Contest dice deferred — 1c sign-off: Evade is move-only (`implementation-plan.md`). */
  const contestFailures = 0;
  const damageAfter = ship.damage;

  const pinned = opposingShipsAtHex(view.ships, dest.q, dest.r, view.viewerSeat).length > 0;

  let nextView = moveShipOnView(
    {
      ...view,
      viewerFleet: {
        ...view.viewerFleet,
        ships: view.viewerFleet.ships.map((row) =>
          row.instanceId === ship.instanceId ? { ...row, damage: damageAfter } : row,
        ),
      },
    },
    ship.instanceId,
    dest.q,
    dest.r,
    pinned,
  );

  recordTableDecision({
    promptId: prompt.promptId,
    payload: {
      kind: "evade",
      shipInstanceId: ship.instanceId,
      destQ: dest.q,
      destR: dest.r,
      contestFailures,
    },
  });

  const destHex = view.map.find((hex) => hex.q === dest.q && hex.r === dest.r);
  const wasFaceDown = destHex?.tile.kind === "faceDown";

  if (!wasFaceDown) {
    return {
      view: exhaustTokenAfterAction(
        nextView,
        ship.instanceId,
        "tactical",
        prompt.officerCrewCatalogueId,
      ),
      nextPrompt: null,
      breaksUndoChain: false,
    };
  }

  const revealed = resolveHiddenTile(dest.q, dest.r);
  if (!revealed || revealed.kind === "faceDown") {
    return {
      view: exhaustTokenAfterAction(
        nextView,
        ship.instanceId,
        "tactical",
        prompt.officerCrewCatalogueId,
      ),
      nextPrompt: null,
      breaksUndoChain: false,
    };
  }

  const catalogue = playerShips.find((row) => row.id === ship.shipCatalogueId);
  const stats = catalogue
    ? deriveFleetShipStats(catalogue, ship, ownerGalleryAssetCardsById)
    : { speed: 0 };
  const entryEdge = moveEntryEdgeOnDestination(view.map, ship.mapPosition, dest, stats.speed);
  const baseGates = baseGatesForMapTile(revealed);
  const breaksUndoChain = true;

  if (!baseGates || !entryEdge) {
    const gates = gatesForBoardHex(dest.q, dest.r, [...(baseGates ?? [])]);
    return {
      view: exhaustTokenAfterAction(
        updateMapHex(nextView, dest.q, dest.r, revealed, gates),
        ship.instanceId,
        "tactical",
        prompt.officerCrewCatalogueId,
      ),
      nextPrompt: null,
      breaksUndoChain,
    };
  }

  const rotationSteps = legalMap6RotationSteps(baseGates, entryEdge);
  const defaultSteps = rotationSteps[0] ?? 0;
  const gates = gatesForBoardHex(dest.q, dest.r, rotateEdges(baseGates, defaultSteps));
  nextView = updateMapHex(nextView, dest.q, dest.r, revealed, gates);

  return {
    view: nextView,
    nextPrompt: {
      kind: "orientTile",
      promptId: `${prompt.promptId}-orient`,
      shipInstanceId: ship.instanceId,
      shipName: ship.displayName,
      originQ: ship.mapPosition.q,
      originR: ship.mapPosition.r,
      hexQ: dest.q,
      hexR: dest.r,
      entryEdge,
      tile: revealed,
      rotationSteps,
      selectedRotationSteps: defaultSteps,
      exhaustTacticalOnConfirm: true,
      ...fieldsFromActionPrompt(prompt),
    },
    breaksUndoChain,
  };
}

export function confirmTableTacticalRepair(
  view: GameView,
  prompt: Extract<TablePromptView, { kind: "tacticalRepairConfirm" }>,
): GameView | null {
  const ship = view.viewerFleet.ships.find((row) => row.instanceId === prompt.shipInstanceId);
  if (!ship || ship.damage <= 0) {
    return null;
  }
  if (opposingShipsAtHex(view.ships, ship.mapPosition.q, ship.mapPosition.r, view.viewerSeat).length > 0) {
    return null;
  }

  recordTableDecision({
    promptId: prompt.promptId,
    payload: { kind: "tacticalRepair", shipInstanceId: prompt.shipInstanceId },
  });

  return exhaustTokenAfterAction(
    {
      ...view,
      viewerFleet: {
        ...view.viewerFleet,
        ships: view.viewerFleet.ships.map((row) =>
          row.instanceId === prompt.shipInstanceId ? { ...row, damage: row.damage - 1 } : row,
        ),
      },
    },
    prompt.shipInstanceId,
    "tactical",
    prompt.officerCrewCatalogueId,
  );
}

export { beamProjectorKind };