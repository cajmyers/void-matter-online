import { playerShips } from "@void-matter/content";
import type { SeatNumber } from "../components/game/resources";
import { ownerGalleryAssetCardsById } from "../fixtures/sectorAssetCards";
import type { FleetShipView } from "./fleetView";
import { deriveFleetShipStats } from "./fleetShipStats";
import { isMoveBlockedForShip } from "./fleetShipMove";
import type { MapHexView, ShipOnMapView } from "./mapView";
import { reachableMoveHexKeys } from "./reachableMoveHexes";
import type { TablePromptView } from "./tablePromptView";

export function buildMoveDestinationPrompt(
  map: readonly MapHexView[],
  shipsOnMap: readonly ShipOnMapView[],
  ownerSeat: SeatNumber,
  ship: FleetShipView,
  promptId: string,
): TablePromptView | null {
  const catalogue = playerShips.find((row) => row.id === ship.shipCatalogueId);
  if (!catalogue) {
    return null;
  }
  if (isMoveBlockedForShip(ship, shipsOnMap, ownerSeat)) {
    return {
      kind: "moveDestination",
      promptId,
      shipInstanceId: ship.instanceId,
      shipName: ship.displayName,
      reachableHexKeys: [],
      moveBlocked: "pinned",
    };
  }
  const stats = deriveFleetShipStats(catalogue, ship, ownerGalleryAssetCardsById);
  const reachableHexKeys = reachableMoveHexKeys(map, ship.mapPosition, stats.speed);
  return {
    kind: "moveDestination",
    promptId,
    shipInstanceId: ship.instanceId,
    shipName: ship.displayName,
    reachableHexKeys,
  };
}