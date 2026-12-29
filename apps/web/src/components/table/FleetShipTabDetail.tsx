import type { FleetShipStatsSummary } from "../../view/fleetShipStats";
import { FleetShipTabStatLine } from "./FleetShipTabStatLine";

export function FleetShipTabDetail({ stats }: { readonly stats: FleetShipStatsSummary | undefined }) {
  return stats ? <FleetShipTabStatLine stats={stats} /> : null;
}