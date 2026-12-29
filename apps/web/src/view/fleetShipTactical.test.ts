import { describe, expect, it } from "vitest";
import { midGame4SeatView } from "../fixtures/scenarios/midGame4Seat";
import { isRepairBlockedByOpposingShips, tacticalKindsForShip } from "./fleetShipTactical";

describe("fleetShipTactical", () => {
  const { ships, viewerSeat, viewerFleet } = midGame4SeatView;

  it("omits Repair at Vulkan's Forge with opposing ships", () => {
    const corvetteB = viewerFleet.ships.find((row) => row.displayName === "Corvette B");
    expect(corvetteB).toBeDefined();
    expect(isRepairBlockedByOpposingShips(corvetteB!, ships, viewerSeat)).toBe(true);
    expect(tacticalKindsForShip(corvetteB!, ships, viewerSeat)).toEqual(["Attack", "Evade"]);
  });

  it("includes Repair when the hex has no opposing ships", () => {
    const corvetteC = viewerFleet.ships.find((row) => row.displayName === "Corvette C");
    expect(corvetteC).toBeDefined();
    expect(tacticalKindsForShip(corvetteC!, ships, viewerSeat)).toEqual(["Attack", "Evade", "Repair"]);
  });
});