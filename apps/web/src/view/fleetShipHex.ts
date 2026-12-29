import type { SeatNumber } from "../components/game/resources";
import type { ShipOnMapView } from "./mapView";

/** Rival/bot (different `seat`) or enemy faction ship on the map (`design-decisions.md`). */
export function isOpposingShipMarker(marker: ShipOnMapView, ownerSeat: SeatNumber): boolean {
  if (marker.enemyFactionId) {
    return true;
  }
  return marker.seat !== ownerSeat;
}

/** Any opposing player or enemy faction ship in this hex blocks Move, Interact, and Repair (table slice). */
export function hasOpposingShipsInHex(
  shipsOnMap: readonly ShipOnMapView[],
  q: number,
  r: number,
  ownerSeat: SeatNumber,
): boolean {
  return shipsOnMap.some(
    (marker) => marker.q === q && marker.r === r && isOpposingShipMarker(marker, ownerSeat),
  );
}