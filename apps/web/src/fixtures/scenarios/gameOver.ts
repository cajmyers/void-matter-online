import type { GameView } from "../../view/gameView";
import { midGame4SeatView } from "./midGame4Seat";

/** Bot C reaches three taken VM (`design-decisions.md` winning). */
export const gameOverView: GameView = {
  ...midGame4SeatView,
  scenarioId: "gameOver",
  gameRound: 7,
  activeSeat: 4,
  seats: midGame4SeatView.seats.map((row) =>
    row.seat === 4 ? { ...row, vmTaken: 3 } : row,
  ),
  rivals: midGame4SeatView.rivals.map((rival) =>
    rival.seat === 4 ? { ...rival, vmTaken: 3 } : rival,
  ),
  gameOver: { winnerLabel: "Bot C" },
};