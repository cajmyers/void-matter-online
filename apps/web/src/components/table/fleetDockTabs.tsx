import { playerShips } from "@void-matter/content";
import type { GalleryCrewCard } from "../../fixtures/crewCardFixtures";
import { ownerGalleryAssetCardsById } from "../../fixtures/sectorAssetCards";
import { deriveFleetShipStats, formatFleetShipTabStats } from "../../view/fleetShipStats";
import type { ViewerFleetView } from "../../view/fleetView";
import type { MapHexView, ShipOnMapView } from "../../view/mapView";
import type { TableCardInspectTarget } from "../../view/marketCardInspect";
import type { ZoneTabDockTab } from "../game/ZoneTabDock";
import { FleetShipInfoBox } from "./FleetShipInfoBox";
import { FleetShipTabActions } from "./FleetShipTabActions";
import { FleetShipTabDetail } from "./FleetShipTabDetail";

const shipRim = "var(--game-ship-rim)";

export function buildFleetDockTabs(
  fleet: ViewerFleetView,
  crewById: Readonly<Record<string, GalleryCrewCard>>,
  map: readonly MapHexView[],
  shipsOnMap: readonly ShipOnMapView[],
  onInspectCard?: (target: TableCardInspectTarget) => void,
  onHighlightShip?: (instanceId: string) => void,
  highlightedShipInstanceId?: string,
  onHoverShip?: (instanceId: string | null) => void,
  viewerActionsInactive = false,
): readonly ZoneTabDockTab[] {
  const seat = fleet.seat;
  return fleet.ships.map((ship) => {
    const catalogue = playerShips.find((row) => row.id === ship.shipCatalogueId);
    const stats = catalogue ? deriveFleetShipStats(catalogue, ship, ownerGalleryAssetCardsById) : undefined;
  return {
    id: ship.instanceId,
    shortLabel: ship.displayName,
    ariaLabel: [ship.displayName, stats ? formatFleetShipTabStats(stats) : ""].filter(Boolean).join(". "),
    rim: shipRim,
    tabDetail: <FleetShipTabDetail stats={stats} />,
    tabAside: (
      <FleetShipTabActions
        ship={ship}
        crewById={crewById}
        map={map}
        shipsOnMap={shipsOnMap}
        ownerSeat={seat}
        viewerActionsInactive={viewerActionsInactive}
      />
    ),
    panel: (
      <FleetShipInfoBox
        ship={ship}
        seat={fleet.seat}
        crewById={crewById}
        onInspectCard={onInspectCard}
        highlighted={highlightedShipInstanceId !== undefined && highlightedShipInstanceId === ship.instanceId}
        onHighlight={onHighlightShip ? () => onHighlightShip(ship.instanceId) : undefined}
        onBoardHover={onHoverShip ? () => onHoverShip(ship.instanceId) : undefined}
        onBoardHoverEnd={onHoverShip ? () => onHoverShip(null) : undefined}
      />
    ),
  };
  });
}

export function defaultFleetDockTab(fleet: ViewerFleetView): string {
  return fleet.selectedInstanceId;
}