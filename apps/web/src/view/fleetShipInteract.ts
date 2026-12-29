import type { SeatNumber } from "../components/game/resources";
import { anomalyFixtures } from "../fixtures/tiles";
import { isTradeOrInteractBlockedByOpposingShips } from "./fleetShipMove";
import type { FleetShipView } from "./fleetView";
import type { MapHexView, ShipOnMapView } from "./mapView";
import type { TablePromptView } from "./tablePromptView";

/** Nexus Interact options (`MAP-4`, `NEX-1`, design-decisions Upgrades at a Nexus). */
export const nexusInteractKinds = [
  "Upgrade — buy a card",
  "Commission",
  "Recruit",
  "Build ship",
  "Nexus Hop",
] as const;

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
): readonly string[] {
  if (isTradeOrInteractBlockedByOpposingShips(ship, shipsOnMap, ownerSeat)) {
    return [];
  }
  const hex = hexAtShip(map, ship);
  if (!hex) {
    return [];
  }
  const tile = hex.tile;
  if (tile.kind === "nexusCentral" || tile.kind === "nexusRim") {
    return nexusInteractKinds;
  }
  if (tile.kind === "anomaly") {
    const row = anomalyFixtures.find((candidate) => candidate.name === tile.anomalyName);
    if (row?.ability === "interact") {
      return [tile.anomalyName];
    }
    return [];
  }
  return [];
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
      shipName: ship.displayName,
      interactBlocked: "opposingShips",
    };
  }
  const kinds = interactKindsForShip(map, shipsOnMap, ownerSeat, ship);
  return {
    kind: "chooseInteractKind",
    promptId,
    shipName: ship.displayName,
    kinds,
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