import type { SeatNumber } from "../game/resources";
import type { GalleryCrewCard } from "../../fixtures/crewCardFixtures";
import type { FleetShipView } from "../../view/fleetView";
import { interactKindsForShip } from "../../view/fleetShipInteract";
import type { MapHexView, ShipOnMapView } from "../../view/mapView";
import { ActionTokenControl } from "../game/ActionTokenControl";
import { fleetDockActionTokenSize } from "./fleetDockActionTokenSize";
import styles from "./FleetShipTabActions.module.css";

export function FleetShipTabActions({
  ship,
  crewById,
  map,
  shipsOnMap,
  ownerSeat,
  viewerActionsInactive = false,
}: {
  readonly ship: FleetShipView;
  readonly crewById: Readonly<Record<string, GalleryCrewCard>>;
  readonly map: readonly MapHexView[];
  readonly shipsOnMap: readonly ShipOnMapView[];
  readonly ownerSeat: SeatNumber;
  readonly viewerActionsInactive?: boolean;
}) {
  return (
    <div className={styles.row} data-fleet-ship-actions>
      <ActionTokenControl
        kind="move"
        size={fleetDockActionTokenSize}
        exhausted={Boolean(viewerActionsInactive || ship.moveTokenExhausted || ship.pinned)}
        scope="ship"
        dock
        shipInstanceId={ship.instanceId}
      />
      {ship.crewCatalogueIds.map((crewId) => {
        const crew = crewById[crewId];
        if (!crew) {
          return null;
        }
        return (
          <ActionTokenControl
            key={crewId}
            kind={crew.action}
            size={fleetDockActionTokenSize}
            officer
            exhausted={Boolean(
              viewerActionsInactive ||
                ship.crewTokenExhausted?.[crewId] ||
                (crew.action === "move" && ship.pinned) ||
                (crew.action === "interact" &&
                  interactKindsForShip(map, shipsOnMap, ownerSeat, ship).length === 0),
            )}
            scope={crew.title}
            dock
            shipInstanceId={ship.instanceId}
            officerCrewCatalogueId={crewId}
          />
        );
      })}
    </div>
  );
}