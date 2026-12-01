import { formatFleetShipTabStats, type FleetShipStatsSummary } from "../../view/fleetShipStats";
import { Typography } from "../Typography/Typography";
import styles from "./FleetShipTabStatLine.module.css";

export function FleetShipTabStatLine({
  stats,
  truncate = false,
}: {
  readonly stats: FleetShipStatsSummary;
  readonly truncate?: boolean;
}) {
  const className = [styles.line, truncate ? styles.truncate : ""].filter(Boolean).join(" ");
  return (
    <Typography variant="caption" className={className}>
      {formatFleetShipTabStats(stats)}
    </Typography>
  );
}