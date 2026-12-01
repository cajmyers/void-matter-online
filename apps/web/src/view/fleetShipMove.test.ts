import { describe, expect, it } from "vitest";
import { midGame4SeatView } from "../fixtures/scenarios/midGame4Seat";
import { isMoveBlockedForShip } from "./fleetShipMove";

describe("isMoveBlockedForShip", () => {
  it("blocks Corvette B while pinned on Vulkan's Forge", () => {
    const ship = midGame4SeatView.viewerFleet.ships.find((row) => row.instanceId === "seat1-corvette-b");
    expect(ship).toBeDefined();
    if (!ship) return;
    expect(isMoveBlockedForShip(ship, midGame4SeatView.ships, midGame4SeatView.viewerSeat)).toBe(true);
  });

  it("allows Corvette A on its own start nexus", () => {
    const ship = midGame4SeatView.viewerFleet.ships.find((row) => row.instanceId === "seat1-corvette-a");
    expect(ship).toBeDefined();
    if (!ship) return;
    expect(isMoveBlockedForShip(ship, midGame4SeatView.ships, midGame4SeatView.viewerSeat)).toBe(false);
  });
});