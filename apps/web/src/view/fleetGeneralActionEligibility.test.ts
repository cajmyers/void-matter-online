import { describe, expect, it } from "vitest";
import { midGame4SeatView } from "../fixtures/scenarios/midGame4Seat";
import {
  eligibleShipInstanceIdsForGeneralAction,
  isFleetGeneralActionReady,
  isShipEligibleForTrade,
} from "./fleetGeneralActionEligibility";

describe("fleetGeneralActionEligibility", () => {
  const { map, ships, viewerSeat, viewerFleet } = midGame4SeatView;

  it("keeps Trade ready while any ship can trade", () => {
    const eligible = eligibleShipInstanceIdsForGeneralAction("trade", map, ships, viewerSeat, viewerFleet);
    expect(eligible.length).toBeGreaterThan(0);
    expect(isFleetGeneralActionReady("trade", map, ships, viewerSeat, viewerFleet)).toBe(true);
  });

  it("excludes Corvette B from trade while rivals share Vulkan's Forge (`TRD-2`)", () => {
    const corvetteB = viewerFleet.ships.find((row) => row.displayName === "Corvette B");
    expect(corvetteB).toBeDefined();
    expect(isShipEligibleForTrade(map, ships, viewerSeat, corvetteB!)).toBe(false);
    const eligible = eligibleShipInstanceIdsForGeneralAction("trade", map, ships, viewerSeat, viewerFleet);
    expect(eligible).not.toContain(corvetteB!.instanceId);
    expect(eligible).toContain("seat1-corvette-c");
    expect(eligible).toHaveLength(1);
  });
});