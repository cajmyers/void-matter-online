import { describe, expect, it } from "vitest";
import { midGame4SeatHiddenTileAt, midGame4SeatView } from "../fixtures/scenarios/midGame4Seat";
import { confirmTableMoveDestination } from "./applyTableMove";
import { buildMoveDestinationPrompt } from "./buildMoveDestinationPrompt";
import { popTableUndoSnapshot, pushTableUndoSnapshot } from "./tableTurnUndo";

describe("move undo snapshot", () => {
  it("restores ship position and Move token after undo on a revealed hex", () => {
    const ship = midGame4SeatView.viewerFleet.ships[0]!;
    const prompt = buildMoveDestinationPrompt(
      midGame4SeatView.map,
      midGame4SeatView.ships,
      midGame4SeatView.viewerSeat,
      ship,
      "undo-move-test",
    );
    if (!prompt || prompt.kind !== "moveDestination") return;

    const stack = pushTableUndoSnapshot([], midGame4SeatView);
    const result = confirmTableMoveDestination(
      midGame4SeatView,
      prompt,
      { q: -1, r: -1 },
      midGame4SeatHiddenTileAt,
    );
    expect(result.breaksUndoChain).toBe(false);

    const { prior } = popTableUndoSnapshot(stack);
    expect(prior).toEqual(midGame4SeatView);
    const moved = result.view.viewerFleet.ships.find((row) => row.instanceId === ship.instanceId);
    expect(moved?.mapPosition).toEqual({ q: -1, r: -1 });
    expect(moved?.moveTokenExhausted).toBe(true);
    const restored = prior!.viewerFleet.ships.find((row) => row.instanceId === ship.instanceId);
    expect(restored?.moveTokenExhausted).toBeUndefined();
    expect(restored?.mapPosition).toEqual(ship.mapPosition);
  });
});