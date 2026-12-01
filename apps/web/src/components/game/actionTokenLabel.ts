import type { ActionTokenKind } from "./resources";

const labels: Readonly<Record<ActionTokenKind, string>> = {
  move: "Move",
  trade: "Trade",
  interact: "Interact",
  tactical: "Tactical",
};

export function actionTokenAriaLabel(
  kind: ActionTokenKind,
  exhausted: boolean,
  options?: { readonly officer?: boolean; readonly scope?: string },
): string {
  const scope = options?.scope ? ` ${options.scope}` : "";
  const officer = options?.officer ? ", officer" : "";
  return `${labels[kind]}${scope} token, ${exhausted ? "exhausted" : "ready"}${officer}`;
}

export function actionTokenTitle(
  kind: ActionTokenKind,
  exhausted: boolean,
  options?: { readonly officer?: boolean },
): string {
  const officer = options?.officer ? " (officer, one ship only)" : "";
  return `${labels[kind]}: ${exhausted ? "exhausted" : "ready"}${officer}`;
}