import { ResourceCube } from "./ResourceCube";
import { resourceIds } from "./resources";
import type { FactionPoolView } from "./FactionPoolCounts";
import { Typography } from "../Typography/Typography";
import styles from "./FactionPoolStore.module.css";

export function FactionPoolStore({
  pool,
  cubeSize = 28,
  compact = false,
}: {
  readonly pool: FactionPoolView;
  readonly cubeSize?: number;
  readonly compact?: boolean;
}) {
  return (
    <div className={styles.row} role="list" aria-label="Faction pool">
        {resourceIds.map((resource) => (
          <div key={resource} className={styles.cell} role="listitem">
            <ResourceCube resource={resource} size={cubeSize} {...(compact ? {} : { label: true })} />
            <Typography variant={compact ? "caption" : "numeric"} className={styles.count}>
              {pool[resource]}
            </Typography>
          </div>
        ))}
    </div>
  );
}