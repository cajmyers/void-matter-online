import type { GameView } from "../../view/gameView";
import type { TablePromptView } from "../../view/tablePromptView";
import type { TableScenarioId } from "./scenarioIds";
import { midGame4SeatView } from "./midGame4Seat";

/** Mid-game chrome with a fixture-owned `pending` prompt (`implementation-plan.md` §5.4). */
export function tableScenarioWithPrompt(
  scenarioId: TableScenarioId,
  pending: TablePromptView,
): GameView {
  return { ...midGame4SeatView, scenarioId, pending };
}