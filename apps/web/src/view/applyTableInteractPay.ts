import type { GameView } from "./gameView";
import { confirmTableRecruit } from "./applyTableRecruit";
import { confirmTableUpgradePurchase } from "./applyTableUpgrade";
import type { TablePromptView } from "./tablePromptView";

export function confirmTableInteractPayCost(
  view: GameView,
  prompt: Extract<TablePromptView, { kind: "payCost" }>,
): GameView | null {
  const branch = prompt.interactPurchase?.branch;
  if (!branch) {
    return null;
  }
  if (branch.kind === "upgrade") {
    return confirmTableUpgradePurchase(view, prompt);
  }
  if (branch.kind === "recruit") {
    return confirmTableRecruit(view, prompt);
  }
  return null;
}