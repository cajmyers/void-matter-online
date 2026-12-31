import { describe, expect, it } from "vitest";
import { midGame4SeatView } from "../fixtures/scenarios/midGame4Seat";
import { isRepairBlockedByOpposingShips, tacticalKindsForShip } from "./fleetShipTactical";

describe("fleetShipTactical", () => {
  const { map, ships, viewerSeat, viewerFleet } = midGame4SeatView;

  it("omits Repair at Vulkan's Forge with opposing ships", () => {
    const corvetteB = viewerFleet.ships.find((row) => row.displayName === "Corvette B");
    expect(corvetteB).toBeDefined();
    expect(isRepairBlockedByOpposingShips(corvetteB!, ships, viewerSeat)).toBe(true);
    expect(tacticalKindsForShip(corvetteB!, map, ships, viewerSeat)).toEqual(["Attack", "Evade"]);
  });

  it("includes Repair only with damage and no opposing ships", () => {
    const corvetteC = viewerFleet.ships.find((row) => row.displayName === "Corvette C");
    expect(corvetteC).toBeDefined();
    expect(tacticalKindsForShip(corvetteC!, map, ships, viewerSeat)).toEqual(["Evade"]);
    const damaged = { ...corvetteC!, damage: 1 };
    expect(tacticalKindsForShip(damaged, map, ships, viewerSeat)).toEqual(["Evade", "Repair"]);
  });
});