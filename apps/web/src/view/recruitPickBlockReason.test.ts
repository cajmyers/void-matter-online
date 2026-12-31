import { describe, expect, it } from "vitest";
import { midGame4SeatView } from "../fixtures/scenarios/midGame4Seat";
import { recruitPickBlockReason } from "./applyTableRecruit";

describe("recruitPickBlockReason", () => {
  it("marks unaffordable crew when the ship has a free berth", () => {
    const view = {
      ...midGame4SeatView,
      seats: midGame4SeatView.seats.map((row) =>
        row.seat === 1 ? { ...row, pool: { tc: 0, h3: 0, pc: 0, qp: 0 } } : row,
      ),
      viewerFleet: {
        ...midGame4SeatView.viewerFleet,
        ships: midGame4SeatView.viewerFleet.ships.map((row) =>
          row.instanceId === "seat1-corvette-c" ? { ...row, crewCatalogueIds: [] } : row,
        ),
      },
    };
    expect(recruitPickBlockReason(view, "seat1-corvette-c", "merchant")).toBe("afford");
  });

  it("does not block recruits when the ship crew capacity is full", () => {
    expect(recruitPickBlockReason(midGame4SeatView, "seat1-corvette-a", "tactical")).toBeNull();
  });
});