import type { GameView } from "../../view/gameView";
import { midGame4SeatView } from "./midGame4Seat";

/** Maintenance phase with Market Shift highlighted in the ten-step list. */
export const maintenanceStepView: GameView = {
  ...midGame4SeatView,
  scenarioId: "maintenanceStep",
  gameRound: 5,
  phase: "Maintenance",
  maintenanceStep: "Market Shift",
};