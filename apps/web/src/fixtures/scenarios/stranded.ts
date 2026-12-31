import type { GameView } from "../../view/gameView";
import { midGame4SeatView } from "./midGame4Seat";

/** Stranded-seat warning for the viewer (`CON-1`). */
export const strandedView: GameView = {
  ...midGame4SeatView,
  scenarioId: "stranded",
  stranded: { seatLabel: "You" },
};