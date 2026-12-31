import type { ActionTokenKind } from "../components/game/resources";
import type { TablePromptView } from "./tablePromptView";

/** Maps a fleet-rail action icon to the first sub-prompt (fixture slice; engine later). */
export function tablePromptForAction(
  kind: ActionTokenKind,
  options: { readonly promptId: string; readonly shipName: string },
): TablePromptView | null {
  const { promptId, shipName } = options;
  switch (kind) {
    case "move":
      return null;
    case "trade":
      return null;
    case "interact":
      return null;
    case "tactical":
      return {
        kind: "chooseTacticalKind",
        promptId,
        shipInstanceId: "fixture-ship",
        shipName,
      };
    default:
      return null;
  }
}