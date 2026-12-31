import { describe, expect, it } from "vitest";
import { midGame4SeatView } from "../fixtures/scenarios/midGame4Seat";
import { popTableUndoSnapshot, pushTableUndoSnapshot } from "./tableTurnUndo";

describe("tableTurnUndo", () => {
  it("pushes and pops fixture snapshots", () => {
    const mutated = {
      ...midGame4SeatView,
      gameRound: midGame4SeatView.gameRound + 1,
    };
    const stack = pushTableUndoSnapshot([], midGame4SeatView);
    const stacked = pushTableUndoSnapshot(stack, mutated);
    expect(stacked).toHaveLength(2);

    const firstPop = popTableUndoSnapshot(stacked);
    expect(firstPop.prior?.gameRound).toBe(mutated.gameRound);
    expect(firstPop.stack).toHaveLength(1);

    const secondPop = popTableUndoSnapshot(firstPop.stack);
    expect(secondPop.prior).toEqual(midGame4SeatView);
    expect(secondPop.stack).toHaveLength(0);

    const emptyPop = popTableUndoSnapshot(secondPop.stack);
    expect(emptyPop.prior).toBeNull();
  });
});