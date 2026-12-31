import { describe, expect, it } from "vitest";
import { midGame4SeatView } from "../fixtures/scenarios/midGame4Seat";
import { upgradePickBlockReason } from "./applyTableUpgrade";

describe("upgradePickBlockReason", () => {
  it("marks unaffordable cards when the ship has install space", () => {
    const shipId = "seat1-corvette-c";
    expect(upgradePickBlockReason(midGame4SeatView, shipId, "laser-cannon")).toBe("afford");
  });

  it("marks cards that do not fit install space before afford", () => {
    const shipId = "seat1-corvette-a";
    expect(upgradePickBlockReason(midGame4SeatView, shipId, "beam-projector")).toBe("slot");
  });
});