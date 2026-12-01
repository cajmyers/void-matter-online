import type { GalleryCrewCard } from "../../fixtures/crewCardFixtures";
import type { FleetShipView } from "../../view/fleetView";
import { ActionTokenControl } from "../game/ActionTokenControl";
import { fleetDockActionTokenSize } from "./fleetDockActionTokenSize";
import styles from "./FleetShipTabActions.module.css";

export function FleetShipTabActions({
  ship,
  crewById,
}: {
  readonly ship: FleetShipView;
  readonly crewById: Readonly<Record<string, GalleryCrewCard>>;
}) {
  return (
    <div className={styles.row} data-fleet-ship-actions>
      <ActionTokenControl
        kind="move"
        size={fleetDockActionTokenSize}
        exhausted={ship.moveTokenExhausted}
        scope="ship"
        dock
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
            exhausted={ship.crewTokenExhausted?.[crewId]}
            scope={crew.title}
            dock
          />
        );
      })}
    </div>
  );
}