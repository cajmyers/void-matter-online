import { neighbourAcross } from "../components/hex/gateConnection";
import { axialKey } from "../components/hex/hexGeometry";
import type { SeatNumber } from "../components/game/resources";
import type { FleetShipView } from "./fleetView";
import { isTradeOrInteractBlockedByOpposingShips } from "./fleetShipMove";
import type { MapHexView, ShipOnMapView } from "./mapView";
import type { TablePromptView } from "./tablePromptView";
import {
  beamProjectorKind,
  evadeDestinationHexKeys,
  opposingShipsAtHex,
  shipHasBeamProjector,
} from "./applyTableTactical";

/** Repair is blocked in hexes with opposing ships (`design-decisions.md` restrictions by opposing ships). */
export function isRepairBlockedByOpposingShips(
  ship: FleetShipView,
  shipsOnMap: readonly ShipOnMapView[],
  ownerSeat: SeatNumber,
): boolean {
  return isTradeOrInteractBlockedByOpposingShips(ship, shipsOnMap, ownerSeat);
}

function adjacentHexKeysWithOpposing(
  map: readonly MapHexView[],
  ship: FleetShipView,
  shipsOnMap: readonly ShipOnMapView[],
  ownerSeat: SeatNumber,
): boolean {
  const origin = ship.mapPosition;
  const originHex = map.find((hex) => hex.q === origin.q && hex.r === origin.r);
  if (!originHex) {
    return false;
  }
  for (const edge of originHex.gates) {
    const neighbour = neighbourAcross(edge, origin.q, origin.r);
    if (
      opposingShipsAtHex(shipsOnMap, neighbour.q, neighbour.r, ownerSeat).length > 0 &&
      evadeDestinationHexKeys(map, origin).includes(axialKey(neighbour.q, neighbour.r))
    ) {
      return true;
    }
  }
  return false;
}

export function tacticalKindsForShip(
  ship: FleetShipView,
  map: readonly MapHexView[],
  shipsOnMap: readonly ShipOnMapView[],
  ownerSeat: SeatNumber,
): readonly string[] {
  const kinds: string[] = ["Evade"];
  if (
    opposingShipsAtHex(shipsOnMap, ship.mapPosition.q, ship.mapPosition.r, ownerSeat).length > 0
  ) {
    kinds.unshift("Attack");
  }
  if (!isRepairBlockedByOpposingShips(ship, shipsOnMap, ownerSeat) && ship.damage > 0) {
    kinds.push("Repair");
  }
  if (shipHasBeamProjector(ship) && adjacentHexKeysWithOpposing(map, ship, shipsOnMap, ownerSeat)) {
    kinds.push(beamProjectorKind);
  }
  return kinds;
}

export function buildChooseTacticalKindPrompt(
  map: readonly MapHexView[],
  shipsOnMap: readonly ShipOnMapView[],
  ownerSeat: SeatNumber,
  ship: FleetShipView,
  promptId: string,
): TablePromptView {
  return {
    kind: "chooseTacticalKind",
    promptId,
    shipInstanceId: ship.instanceId,
    shipName: ship.displayName,
    kinds: tacticalKindsForShip(ship, map, shipsOnMap, ownerSeat),
  };
}