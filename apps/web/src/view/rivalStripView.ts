import type { FactionPoolView } from "../components/game/FactionPoolCounts";
import type { SeatNumber } from "../components/game/resources";
import type { FleetShipView } from "./fleetView";

/** Public rival fleet for the table side rail (`INF-1`, `implementation-plan.md` §5.3). */
export interface RivalStripView {
  readonly seat: SeatNumber;
  readonly label: string;
  readonly vmTaken: number;
  readonly pool: FactionPoolView;
  readonly passed?: boolean;
  /** All bot ships visible to the viewer (no general action tokens). */
  readonly ships: readonly FleetShipView[];
}