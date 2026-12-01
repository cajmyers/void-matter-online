import type { FleetShipStatsSummary } from "../../view/fleetShipStats";
import { FleetShipTabStatLine } from "./FleetShipTabStatLine";

export function FleetShipTabDetail({
  stats,
  truncate = false,
}: {
  readonly stats: FleetShipStatsSummary | undefined;
  readonly truncate?: boolean;
}) {
  return stats ? <FleetShipTabStatLine stats={stats} truncate={truncate} /> : null;
}