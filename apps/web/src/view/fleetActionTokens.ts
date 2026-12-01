import type { GalleryCrewCard } from "../fixtures/crewCardFixtures";
import type { ActionTokenKind } from "../components/game/resources";
import type { FleetShipView } from "./fleetView";
import type { ViewerActionTokenView } from "./actionTokenView";

const actionLabels: Readonly<Record<ActionTokenKind, string>> = {
  move: "Move",
  trade: "Trade",
  interact: "Interact",
  tactical: "Tactical",
};

function tokenLine(kind: ActionTokenKind, exhausted?: boolean, suffix?: string): string {
  const state = exhausted ? "exhausted" : "ready";
  return suffix ? `${actionLabels[kind]} ${suffix}, ${state}` : `${actionLabels[kind]}, ${state}`;
}

export function formatActionTokensForScreenReader(
  ship: FleetShipView,
  crewById: Readonly<Record<string, GalleryCrewCard>>,
): string {
  const parts: string[] = [tokenLine("move", ship.moveTokenExhausted, "ship")];
  for (const crewId of ship.crewCatalogueIds) {
    const crew = crewById[crewId];
    if (!crew) {
      continue;
    }
    parts.push(tokenLine(crew.action, ship.crewTokenExhausted?.[crewId], `officer ${crew.title}`));
  }
  return parts.join("; ");
}

export function formatGeneralActionTokensForScreenReader(tokens: readonly ViewerActionTokenView[]): string {
  return tokens.map((token) => tokenLine(token.kind, token.exhausted, "fleet")).join("; ");
}

/** Ready tokens the viewer would exhaust when passing for the game round. */
export function countViewerReadyActionTokens(
  fleet: { readonly generalActionTokens: readonly ViewerActionTokenView[]; readonly ships: readonly FleetShipView[] },
): number {
  let ready = 0;
  for (const token of fleet.generalActionTokens) {
    if (!token.exhausted) {
      ready += 1;
    }
  }
  for (const ship of fleet.ships) {
    if (!ship.moveTokenExhausted) {
      ready += 1;
    }
    for (const crewId of ship.crewCatalogueIds) {
      if (!ship.crewTokenExhausted?.[crewId]) {
        ready += 1;
      }
    }
  }
  return ready;
}