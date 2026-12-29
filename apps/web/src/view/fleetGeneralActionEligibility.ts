import { playerShips } from "@void-matter/content";
import type { ActionTokenKind } from "../components/game/resources";
import type { SeatNumber } from "../components/game/resources";
import { ownerGalleryAssetCardsById } from "../fixtures/sectorAssetCards";
import { deriveFleetShipStats } from "./fleetShipStats";
import type { FleetShipView, ViewerFleetView } from "./fleetView";
import { interactKindsForShip } from "./fleetShipInteract";
import { tradeLegalityForShip } from "./fleetShipTrade";
import type { MapHexView, ShipOnMapView } from "./mapView";

const generalKinds = ["trade", "interact", "tactical"] as const satisfies readonly ActionTokenKind[];
export type FleetGeneralActionKind = (typeof generalKinds)[number];

export function isFleetGeneralActionKind(kind: ActionTokenKind): kind is FleetGeneralActionKind {
  return (generalKinds as readonly ActionTokenKind[]).includes(kind);
}

export function isShipEligibleForTrade(
  map: readonly MapHexView[],
  shipsOnMap: readonly ShipOnMapView[],
  ownerSeat: SeatNumber,
  ship: FleetShipView,
): boolean {
  const catalogue = playerShips.find((row) => row.id === ship.shipCatalogueId);
  if (!catalogue) {
    return false;
  }
  const stats = deriveFleetShipStats(catalogue, ship, ownerGalleryAssetCardsById);
  return tradeLegalityForShip(map, shipsOnMap, ownerSeat, ship, stats).legal;
}

export function isShipEligibleForInteract(
  map: readonly MapHexView[],
  shipsOnMap: readonly ShipOnMapView[],
  ownerSeat: SeatNumber,
  ship: FleetShipView,
): boolean {
  return interactKindsForShip(map, shipsOnMap, ownerSeat, ship).length > 0;
}

export function isShipEligibleForTactical(_ship: FleetShipView): boolean {
  return true;
}

export function eligibleShipInstanceIdsForGeneralAction(
  kind: FleetGeneralActionKind,
  map: readonly MapHexView[],
  shipsOnMap: readonly ShipOnMapView[],
  ownerSeat: SeatNumber,
  fleet: ViewerFleetView,
): readonly string[] {
  return fleet.ships
    .filter((ship) => {
      if (kind === "trade") {
        return isShipEligibleForTrade(map, shipsOnMap, ownerSeat, ship);
      }
      if (kind === "interact") {
        return isShipEligibleForInteract(map, shipsOnMap, ownerSeat, ship);
      }
      return isShipEligibleForTactical(ship);
    })
    .map((ship) => ship.instanceId);
}

export function isFleetGeneralActionReady(
  kind: FleetGeneralActionKind,
  map: readonly MapHexView[],
  shipsOnMap: readonly ShipOnMapView[],
  ownerSeat: SeatNumber,
  fleet: ViewerFleetView,
): boolean {
  const token = fleet.generalActionTokens.find((row) => row.kind === kind);
  if (token?.exhausted) {
    return false;
  }
  return eligibleShipInstanceIdsForGeneralAction(kind, map, shipsOnMap, ownerSeat, fleet).length > 0;
}