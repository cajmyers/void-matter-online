import { formatFleetShipTabStatsLines, type FleetShipStatsSummary } from "../../view/fleetShipStats";
import { Typography } from "../Typography/Typography";
import styles from "./FleetShipTabStatLine.module.css";

export function FleetShipTabStatLine({ stats }: { readonly stats: FleetShipStatsSummary }) {
  const [line1, line2] = formatFleetShipTabStatsLines(stats);
  return (
    <span className={styles.stack}>
      <Typography variant="caption" className={styles.line}>
        {line1}
      </Typography>
      <Typography variant="caption" className={styles.line}>
        {line2}
      </Typography>
    </span>
  );
}