import type { ActionTokenKind } from "./resources";

const labels: Readonly<Record<ActionTokenKind, string>> = {
  move: "Move",
  trade: "Trade",
  interact: "Interact",
  tactical: "Tactical",
};

const tokenPurpose: Partial<Readonly<Record<ActionTokenKind, string>>> = {
  trade: "harvest and deliver cargo",
  interact: "Nexus and tile effects — buy cards at a Nexus",
};

export function actionTokenAriaLabel(
  kind: ActionTokenKind,
  exhausted: boolean,
  options?: { readonly officer?: boolean; readonly scope?: string },
): string {
  const scope = options?.scope ? ` ${options.scope}` : "";
  const officer = options?.officer ? ", officer" : "";
  const purpose = tokenPurpose[kind];
  const label = purpose ? `${labels[kind]}, ${purpose}` : labels[kind];
  return `${label}${scope} token, ${exhausted ? "exhausted" : "ready"}${officer}`;
}

export function actionTokenTitle(
  kind: ActionTokenKind,
  exhausted: boolean,
  options?: { readonly officer?: boolean },
): string {
  const officer = options?.officer ? " (officer, one ship only)" : "";
  const purpose = tokenPurpose[kind];
  const label = purpose ? `${labels[kind]} (${purpose})` : labels[kind];
  return `${label}: ${exhausted ? "exhausted" : "ready"}${officer}`;
}