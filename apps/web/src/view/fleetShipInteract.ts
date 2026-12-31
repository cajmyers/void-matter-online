import type { SeatNumber } from "../components/game/resources";
import { anomalyFixtures } from "../fixtures/tiles";
import { isTradeOrInteractBlockedByOpposingShips } from "./fleetShipMove";
import type { FleetShipView } from "./fleetView";
import type { MapHexView, ShipOnMapView } from "./mapView";
import {
  nexusInteractKindsForTile,
  type NexusInteractKind,
} from "./nexusInteractKind";
import type { TablePromptView } from "./tablePromptView";

/** @deprecated Use `nexusInteractKindsForTile` / `NexusInteractKind`. */
export const nexusInteractKinds = nexusInteractKindsForTile({ kind: "nexusRim", seat: 1 });

function hexAtShip(map: readonly MapHexView[], ship: FleetShipView): MapHexView | undefined {
  const { q, r } = ship.mapPosition;
  return map.find((row) => row.q === q && row.r === r);
}

/**
 * Legal Interact sub-actions for this ship's hex.
 * Planets have Trade only (`design-decisions.md`); Nexus and interact Anomalies supply Interact.
 */
export function interactKindsForShip(
  map: readonly MapHexView[],
  shipsOnMap: readonly ShipOnMapView[],
  ownerSeat: SeatNumber,
  ship: FleetShipView,
): readonly NexusInteractKind[] {
  if (isTradeOrInteractBlockedByOpposingShips(ship, shipsOnMap, ownerSeat)) {
    return [];
  }
  const hex = hexAtShip(map, ship);
  if (!hex) {
    return [];
  }
  const tile = hex.tile;
  if (tile.kind === "nexusCentral" || tile.kind === "nexusRim") {
    return nexusInteractKindsForTile(tile);
  }
  if (tile.kind === "anomaly") {
    const row = anomalyFixtures.find((candidate) => candidate.name === tile.anomalyName);
    if (row?.ability === "interact") {
      return [];
    }
    return [];
  }
  return [];
}

/** Anomaly Interact uses the tile name as a single pseudo-kind in UI (not yet wired on `#/`). */
export function anomalyInteractLabel(map: readonly MapHexView[], ship: FleetShipView): string | null {
  const hex = hexAtShip(map, ship);
  const tile = hex?.tile;
  if (!tile || tile.kind !== "anomaly") {
    return null;
  }
  const row = anomalyFixtures.find((candidate) => candidate.name === tile.anomalyName);
  if (row?.ability === "interact") {
    return tile.anomalyName;
  }
  return null;
}

export function buildInteractPrompt(
  map: readonly MapHexView[],
  shipsOnMap: readonly ShipOnMapView[],
  ownerSeat: SeatNumber,
  ship: FleetShipView,
  promptId: string,
): TablePromptView {
  if (isTradeOrInteractBlockedByOpposingShips(ship, shipsOnMap, ownerSeat)) {
    return {
      kind: "chooseInteractKind",
      promptId,
      shipInstanceId: ship.instanceId,
      shipName: ship.displayName,
      interactBlocked: "opposingShips",
    };
  }
  const kinds = interactKindsForShip(map, shipsOnMap, ownerSeat, ship);
  const anomalyLabel = anomalyInteractLabel(map, ship);
  return {
    kind: "chooseInteractKind",
    promptId,
    shipInstanceId: ship.instanceId,
    shipName: ship.displayName,
    kinds,
    ...(anomalyLabel ? { anomalyInteractLabel: anomalyLabel } : {}),
  };
}

export function isInteractTokenDisabled(
  map: readonly MapHexView[],
  shipsOnMap: readonly ShipOnMapView[],
  ownerSeat: SeatNumber,
  ship: FleetShipView,
  interactTokenExhausted: boolean,
): boolean {
  if (interactTokenExhausted) {
    return true;
  }
  return interactKindsForShip(map, shipsOnMap, ownerSeat, ship).length === 0;
}