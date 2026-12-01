import { ResourceCube } from "./ResourceCube";
import type { ResourceOrVm } from "./resources";
import { Typography } from "../Typography/Typography";
import styles from "./CargoHoldSlots.module.css";

export interface CargoHoldShipView {
  readonly shipLabel: string;
  readonly slots: readonly (ResourceOrVm | null)[];
}

export function CargoHoldSlots({
  ships,
  cubeSize = 22,
}: {
  readonly ships: readonly CargoHoldShipView[];
  readonly cubeSize?: number;
}) {
  if (ships.length === 0) {
    return null;
  }
  return (
    <div className={styles.stack} aria-label="Ship cargo holds">
      {ships.map((ship) => (
        <div key={ship.shipLabel} className={styles.shipRow}>
          <Typography variant="caption" className={styles.shipLabel}>
            {ship.shipLabel}
          </Typography>
          <div className={styles.slots} role="list">
            {ship.slots.map((resource, index) => (
              <span
                key={`${ship.shipLabel}-${index}`}
                className={styles.slot}
                role="listitem"
                {...(resource ? { "aria-label": resource } : { "aria-label": "Empty cargo slot" })}
              >
                {resource ? <ResourceCube resource={resource} size={cubeSize} /> : null}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}