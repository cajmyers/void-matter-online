import { describe, expect, it } from "vitest";
import { midGame4SeatView } from "../fixtures/scenarios/midGame4Seat";
import { buildInteractPrompt, isInteractTokenDisabled } from "./buildInteractPrompt";

describe("buildInteractPrompt", () => {
  it("blocks Interact when rivals share the hex", () => {
    const ship = midGame4SeatView.viewerFleet.ships.find((row) => row.instanceId === "seat1-corvette-b");
    expect(ship).toBeDefined();
    if (!ship) return;
    const prompt = buildInteractPrompt(
      midGame4SeatView.map,
      midGame4SeatView.ships,
      midGame4SeatView.viewerSeat,
      ship,
      "i1",
    );
    expect(prompt.kind).toBe("chooseInteractKind");
    if (prompt.kind !== "chooseInteractKind") return;
    expect(prompt.interactBlocked).toBe("opposingShips");
  });

  it("allows Interact alone on start Nexus", () => {
    const ship = midGame4SeatView.viewerFleet.ships.find((row) => row.instanceId === "seat1-corvette-a");
    expect(ship).toBeDefined();
    if (!ship) return;
    const prompt = buildInteractPrompt(
      midGame4SeatView.map,
      midGame4SeatView.ships,
      midGame4SeatView.viewerSeat,
      ship,
      "i2",
    );
    if (prompt.kind !== "chooseInteractKind") return;
    expect(prompt.interactBlocked).toBeUndefined();
    expect(
      isInteractTokenDisabled(midGame4SeatView.map, midGame4SeatView.ships, midGame4SeatView.viewerSeat, ship, false),
    ).toBe(false);
  });
});