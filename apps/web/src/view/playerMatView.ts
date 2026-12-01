import type { SeatNumber } from "../components/game/resources";

/** Viewer seat player mat — missions and off-ship components (`DCK-4`, `implementation-plan.md` §5.3). */
export interface ViewerPlayerMatView {
  readonly seat: SeatNumber;
  readonly heldMissionIds: readonly string[];
  /** Set-aside or purchased rewards not installed on a ship (`DCK-4`). */
  readonly uninstalledComponentIds: readonly string[];
}