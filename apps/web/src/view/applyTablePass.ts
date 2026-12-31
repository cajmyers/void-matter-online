import type { ResourceId } from "../components/game/resources";
import type { SeatNumber } from "../components/game/resources";
import {
  availablePassPickResources,
  fixtureBotPassPick,
  initialCentralNexusPassSupply,
} from "./centralNexusPassSupply";
import type { GameView } from "./gameView";
import type { FleetShipView, ViewerFleetView } from "./fleetView";
import type { RivalStripView } from "./rivalStripView";
import { recordTableDecision } from "./recordTableDecision";
import type { TablePromptView } from "./tablePromptView";
export function nextSeatInOrder(seat: SeatNumber, seatCount: GameView["seatCount"]): SeatNumber {
  return (((seat % seatCount) + 1) as SeatNumber);
}

export function seatIsPassed(view: GameView, seat: SeatNumber): boolean {
  return view.seats.find((row) => row.seat === seat)?.passed === true;
}

export function allSeatsPassed(view: GameView): boolean {
  return view.seats.every((row) => row.passed === true);
}

export function nextUnpassedSeat(view: GameView, afterSeat: SeatNumber): SeatNumber | null {
  let candidate = afterSeat;
  for (let step = 0; step < view.seatCount; step += 1) {
    candidate = nextSeatInOrder(candidate, view.seatCount);
    if (!seatIsPassed(view, candidate)) {
      return candidate;
    }
  }
  return null;
}

function exhaustShipTokens(ship: FleetShipView): FleetShipView {
  const crewTokenExhausted: Partial<Record<string, boolean>> = {};
  for (const crewId of ship.crewCatalogueIds) {
    crewTokenExhausted[crewId] = true;
  }
  return {
    ...ship,
    moveTokenExhausted: true,
    crewTokenExhausted,
  };
}

export function exhaustViewerFleetForPass(fleet: ViewerFleetView): ViewerFleetView {
  return {
    ...fleet,
    generalActionTokens: fleet.generalActionTokens.map((token) => ({ ...token, exhausted: true })),
    ships: fleet.ships.map(exhaustShipTokens),
  };
}

function exhaustRivalShips(ships: readonly FleetShipView[]): readonly FleetShipView[] {
  return ships.map(exhaustShipTokens);
}

function takePassResourceFromCentralNexus(view: GameView, resource: ResourceId): GameView {
  const remaining = view.centralNexusPassSupply[resource];
  if (remaining <= 0) {
    return view;
  }
  return {
    ...view,
    centralNexusPassSupply: {
      ...view.centralNexusPassSupply,
      [resource]: remaining - 1,
    },
  };
}

function grantPassResourceToSeat(view: GameView, seat: SeatNumber, resource: ResourceId): GameView {
  return {
    ...view,
    seats: view.seats.map((row) =>
      row.seat === seat
        ? {
            ...row,
            pool: {
              ...row.pool,
              [resource]: row.pool[resource] + 1,
            },
          }
        : row,
    ),
  };
}

function markSeatPassed(
  view: GameView,
  seat: SeatNumber,
  passResource: ResourceId | null,
): GameView {
  let next: GameView = {
    ...view,
    seats: view.seats.map((row) => (row.seat === seat ? { ...row, passed: true } : row)),
    rivals: view.rivals.map((rival) =>
      rival.seat === seat ? { ...rival, passed: true } : rival,
    ),
  };
  if (passResource) {
    next = takePassResourceFromCentralNexus(next, passResource);
    next = grantPassResourceToSeat(next, seat, passResource);
  }
  if (seat === view.viewerSeat) {
    next = {
      ...next,
      viewerFleet: exhaustViewerFleetForPass(next.viewerFleet),
    };
  } else {
    next = {
      ...next,
      rivals: next.rivals.map((rival) =>
        rival.seat === seat ? { ...rival, ships: exhaustRivalShips(rival.ships) } : rival,
      ),
    };
  }
  return next;
}

function clearPassedFlags(view: GameView): GameView {
  const stripPassed = <T extends { readonly passed?: boolean }>(row: T): T => {
    const { passed: _removed, ...rest } = row;
    return rest as T;
  };
  return {
    ...view,
    seats: view.seats.map((row) => stripPassed(row)),
    rivals: view.rivals.map((row) => stripPassed(row)),
  };
}

function refreshActionTokensForNewRound(view: GameView): GameView {
  return {
    ...view,
    viewerFleet: {
      ...view.viewerFleet,
      generalActionTokens: view.viewerFleet.generalActionTokens.map((token) => ({
        ...token,
        exhausted: false,
      })),
      ships: view.viewerFleet.ships.map((ship) => ({
        ...ship,
        moveTokenExhausted: false,
        crewTokenExhausted: undefined,
      })),
    },
    rivals: view.rivals.map((rival) => ({
      ...rival,
      ships: rival.ships.map((ship) => ({
        ...ship,
        moveTokenExhausted: false,
        crewTokenExhausted: undefined,
      })),
    })),
  };
}

export function startNewActionRound(view: GameView): GameView {
  return refreshActionTokensForNewRound({
    ...clearPassedFlags(view),
    gameRound: view.gameRound + 1,
    phase: "Action",
    maintenanceStep: undefined,
    activeSeat: view.firstPlayerSeat,
    centralNexusPassSupply: initialCentralNexusPassSupply(),
  });
}

export function buildPassPickResourcePrompt(
  view: GameView,
  promptId: string,
): TablePromptView | null {
  const pickResources = availablePassPickResources(view.centralNexusPassSupply);
  if (pickResources.length === 0) {
    return null;
  }
  return {
    kind: "passPickResource",
    promptId,
    pickResources,
  };
}

/** Apply Pass for one seat (exhaust tokens, mark passed, take from Central Nexus). */
export function passOneSeat(
  view: GameView,
  seat: SeatNumber,
  passResource: ResourceId | null,
): GameView {
  if (seatIsPassed(view, seat)) {
    return view;
  }
  return markSeatPassed(view, seat, passResource);
}

/** Move the turn indicator to the next seat still in the Action phase, or start a new Action round. */
export function advanceToNextSeatAfterPass(view: GameView): GameView {
  if (allSeatsPassed(view)) {
    return startNewActionRound(view);
  }
  const next = nextUnpassedSeat(view, view.activeSeat);
  if (!next) {
    return startNewActionRound(view);
  }
  return { ...view, activeSeat: next };
}

function finishPassForSeat(view: GameView, seat: SeatNumber, passResource: ResourceId | null): GameView {
  recordTableDecision({
    promptId: `table-pass-${seat}-r${view.gameRound}`,
    payload: {
      kind: "pass",
      seat,
      gameRound: view.gameRound,
      passResource: passResource ?? undefined,
    },
  });
  let next = passOneSeat(view, seat, passResource);
  next = advanceToNextSeatAfterPass(next);
  return next;
}

export function confirmTablePassPick(view: GameView, pickResource: ResourceId): GameView {
  if (view.phase !== "Action" || view.activeSeat !== view.viewerSeat) {
    return view;
  }
  if (seatIsPassed(view, view.activeSeat)) {
    return view;
  }
  if (!availablePassPickResources(view.centralNexusPassSupply).includes(pickResource)) {
    return view;
  }
  return finishPassForSeat(view, view.activeSeat, pickResource);
}

/** Pass with no Nexus pick when supply is empty (should not happen with ≤4 seats). */
export function confirmTablePassWithoutResource(view: GameView): GameView {
  if (view.phase !== "Action" || view.activeSeat !== view.viewerSeat || seatIsPassed(view, view.activeSeat)) {
    return view;
  }
  return finishPassForSeat(view, view.activeSeat, null);
}

/** Fixture: end the active non-viewer seat's turn (Pass) and advance — Continue on the fleet rail. */
export function confirmContinueNonViewerTurn(view: GameView): GameView {
  if (view.phase !== "Action" || view.activeSeat === view.viewerSeat) {
    return view;
  }
  const seat = view.activeSeat;
  if (seatIsPassed(view, seat)) {
    return advanceToNextSeatAfterPass(view);
  }
  const passResource = fixtureBotPassPick(view.centralNexusPassSupply);
  recordTableDecision({
    promptId: `table-bot-pass-${seat}-r${view.gameRound}`,
    payload: {
      kind: "pass",
      seat,
      gameRound: view.gameRound,
      fixtureBot: true,
      passResource: passResource ?? undefined,
    },
  });
  let next = passOneSeat(view, seat, passResource);
  return advanceToNextSeatAfterPass(next);
}

/** @deprecated Use confirmTablePassPick after `passPickResource` prompt. */
export function confirmTablePass(view: GameView): GameView {
  const pick = fixtureBotPassPick(view.centralNexusPassSupply);
  if (view.activeSeat === view.viewerSeat && pick) {
    return confirmTablePassPick(view, pick);
  }
  return confirmTablePassWithoutResource(view);
}