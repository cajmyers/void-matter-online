import type { FleetGeneralActionKind } from "./fleetGeneralActionEligibility";
import type { TablePromptView } from "./tablePromptView";

const actionHeadline: Readonly<Record<FleetGeneralActionKind, string>> = {
  trade: "Trade",
  interact: "Interact",
  tactical: "Tactical",
};

export function buildChooseGeneralActionShipPrompt(
  actionKind: FleetGeneralActionKind,
  promptId: string,
  ships: readonly { readonly instanceId: string; readonly shipName: string }[],
): TablePromptView {
  return {
    kind: "chooseGeneralActionShip",
    promptId,
    actionKind,
    actionLabel: actionHeadline[actionKind],
    ships,
  };
}