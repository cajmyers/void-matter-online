import { describe, expect, it } from "vitest";
import { midGame4SeatView } from "../fixtures/scenarios/midGame4Seat";
import { buildMoveDestinationPrompt } from "./buildMoveDestinationPrompt";

describe("buildMoveDestinationPrompt", () => {
  it("returns no destinations for pinned Corvette B", () => {
    const ship = midGame4SeatView.viewerFleet.ships.find((row) => row.instanceId === "seat1-corvette-b");
    expect(ship).toBeDefined();
    if (!ship) return;
    const prompt = buildMoveDestinationPrompt(
      midGame4SeatView.map,
      midGame4SeatView.ships,
      midGame4SeatView.viewerSeat,
      ship,
      "test",
    );
    expect(prompt?.kind).toBe("moveDestination");
    if (prompt?.kind !== "moveDestination") return;
    expect(prompt.moveBlocked).toBe("pinned");
    expect(prompt.reachableHexKeys).toEqual([]);
  });
});