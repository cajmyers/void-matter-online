import { describe, expect, it } from "vitest";
import { midGame4SeatView } from "../fixtures/scenarios/midGame4Seat";
import {
  advanceToNextSeatAfterPass,
  allSeatsPassed,
  confirmContinueNonViewerTurn,
  confirmTablePassPick,
  nextUnpassedSeat,
  passOneSeat,
  seatIsPassed,
  startNewActionRound,
} from "./applyTablePass";

describe("applyTablePass", () => {
  it("marks the active seat passed and exhausts viewer tokens", () => {
    const next = passOneSeat(midGame4SeatView, 1, "h3");
    expect(seatIsPassed(next, 1)).toBe(true);
    expect(next.viewerFleet.generalActionTokens.every((token) => token.exhausted)).toBe(true);
    expect(next.viewerFleet.ships.every((ship) => ship.moveTokenExhausted)).toBe(true);
    const you = next.seats.find((row) => row.seat === 1);
    expect(you?.pool.h3).toBe(midGame4SeatView.seats.find((row) => row.seat === 1)!.pool.h3 + 1);
    expect(next.centralNexusPassSupply.h3).toBe(0);
  });

  it("skips already-passed seats when finding next actor", () => {
    expect(nextUnpassedSeat(midGame4SeatView, 2)).toBe(4);
  });

  it("advances one seat after pass", () => {
    const view = passOneSeat(midGame4SeatView, 1, "pc");
    const advanced = advanceToNextSeatAfterPass(view);
    expect(advanced.activeSeat).toBe(2);
    expect(advanced.gameRound).toBe(4);
    expect(seatIsPassed(advanced, 1)).toBe(true);
  });

  it("confirmTablePassPick moves turn to Bot A and decrements Central Nexus supply", () => {
    const next = confirmTablePassPick(midGame4SeatView, "qp");
    expect(next.activeSeat).toBe(2);
    expect(next.gameRound).toBe(4);
    expect(next.centralNexusPassSupply.qp).toBe(0);
    expect(next.viewerFleet.generalActionTokens.every((token) => token.exhausted)).toBe(true);
  });

  it("startNewActionRound refreshes viewer tokens and pass supply", () => {
    let view = passOneSeat(midGame4SeatView, 1, "h3");
    view = passOneSeat(view, 2, "h3");
    view = passOneSeat(view, 4, "pc");
    expect(allSeatsPassed(view)).toBe(true);
    const next = startNewActionRound(view);
    expect(next.gameRound).toBe(5);
    expect(next.centralNexusPassSupply).toEqual({ tc: 1, h3: 1, pc: 1, qp: 1 });
    expect(next.viewerFleet.generalActionTokens.some((token) => !token.exhausted)).toBe(true);
    expect(seatIsPassed(next, 1)).toBe(false);
  });

  it("confirmContinueNonViewerTurn advances from bot seat and takes first supply type", () => {
    const afterHuman = confirmTablePassPick(midGame4SeatView, "qp");
    const afterBot = confirmContinueNonViewerTurn(afterHuman);
    expect(afterBot.activeSeat).toBe(4);
    expect(afterBot.centralNexusPassSupply.h3).toBe(0);
  });
});