import type { GameView } from "../../view/gameView";
import { midGame4SeatView } from "./midGame4Seat";

/** Rival turn with Pass-to-advance and a single action banner (`implementation-plan.md` §5.4). */
export const botTurnPlaybackView: GameView = {
  ...midGame4SeatView,
  scenarioId: "botTurnPlayback",
  activeSeat: 2,
  botTurnAction: "Interact at Outer Rim Nexus — commissions Industrial Titan",
};