import type { SeatNumber } from "../components/game/resources";
import type { FleetShipView } from "./fleetView";
import { isTradeOrInteractBlockedByOpposingShips } from "./fleetShipMove";
import type { ShipOnMapView } from "./mapView";
import type { TablePromptView } from "./tablePromptView";

const universalTacticalKinds = ["Attack", "Evade"] as const;

/** Repair is blocked in hexes with opposing ships (`design-decisions.md` restrictions by opposing ships). */
export function isRepairBlockedByOpposingShips(
  ship: FleetShipView,
  shipsOnMap: readonly ShipOnMapView[],
  ownerSeat: SeatNumber,
): boolean {
  return isTradeOrInteractBlockedByOpposingShips(ship, shipsOnMap, ownerSeat);
}

export function tacticalKindsForShip(
  ship: FleetShipView,
  shipsOnMap: readonly ShipOnMapView[],
  ownerSeat: SeatNumber,
): readonly string[] {
  const kinds: string[] = [...universalTacticalKinds];
  if (!isRepairBlockedByOpposingShips(ship, shipsOnMap, ownerSeat)) {
    kinds.push("Repair");
  }
  return kinds;
}

export function buildChooseTacticalKindPrompt(
  shipsOnMap: readonly ShipOnMapView[],
  ownerSeat: SeatNumber,
  ship: FleetShipView,
  promptId: string,
): TablePromptView {
  return {
    kind: "chooseTacticalKind",
    promptId,
    shipName: ship.displayName,
    kinds: tacticalKindsForShip(ship, shipsOnMap, ownerSeat),
  };
}