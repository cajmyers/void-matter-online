import { playerShips } from "@void-matter/content";
import { ownerGalleryAssetCardsById } from "../fixtures/sectorAssetCards";
import type { FleetShipView } from "./fleetView";
import { deriveFleetShipStats } from "./fleetShipStats";
import { tradeLegalityForShip, type TradePlanetContext } from "./fleetShipTrade";
import type { SeatNumber } from "../components/game/resources";
import type { MapHexView, ShipOnMapView } from "./mapView";
import type { TablePromptView } from "./tablePromptView";

export function buildTradeCargoPrompt(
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
  const stats = deriveFleetShipStats(catalogue, ship, ownerGalleryAssetCardsById);
  const legality = tradeLegalityForShip(map, shipsOnMap, ownerSeat, ship, stats);
  if (!legality.legal) {
    return {
      kind: "tradeCargo",
      promptId,
      shipInstanceId: ship.instanceId,
      shipName: ship.displayName,
      tradeBlocked: legality.reason,
      context: legality.context,
    };
  }
  return {
    kind: "tradeCargo",
    promptId,
    shipInstanceId: ship.instanceId,
    shipName: ship.displayName,
    context: legality.context,
  };
}