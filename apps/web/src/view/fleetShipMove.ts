import type { SeatNumber } from "../components/game/resources";
import type { FleetShipView } from "./fleetView";
import type { ShipOnMapView } from "./mapView";
import { hasOpposingShipsInHex } from "./fleetShipHex";

/** Move is illegal while the ship is pinned or shares a hex with a rival/enemy (`design-decisions.md` Move). */
export function isMoveBlockedForShip(
  ship: FleetShipView,
  shipsOnMap: readonly ShipOnMapView[],
  ownerSeat: SeatNumber,
): boolean {
  if (ship.pinned) {
    return true;
  }
  const { q, r } = ship.mapPosition;
  return hasOpposingShipsInHex(shipsOnMap, q, r, ownerSeat);
}

/** Trade and Interact cannot be used while rival or enemy faction ships share this hex. */
export function isTradeOrInteractBlockedByOpposingShips(
  ship: FleetShipView,
  shipsOnMap: readonly ShipOnMapView[],
  ownerSeat: SeatNumber,
): boolean {
  const { q, r } = ship.mapPosition;
  return hasOpposingShipsInHex(shipsOnMap, q, r, ownerSeat);
}