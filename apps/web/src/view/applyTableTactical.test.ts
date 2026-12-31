import { describe, expect, it } from "vitest";
import { midGame4SeatView } from "../fixtures/scenarios/midGame4Seat";
import {
  confirmTableTacticalRepair,
  evadeDestinationHexKeys,
  exhaustFleetTacticalToken,
} from "./applyTableTactical";

describe("applyTableTactical", () => {
  it("lists gated adjacent hexes for evade", () => {
    const corvetteB = midGame4SeatView.viewerFleet.ships.find(
      (row) => row.displayName === "Corvette B",
    );
    expect(corvetteB).toBeDefined();
    const keys = evadeDestinationHexKeys(midGame4SeatView.map, corvetteB!.mapPosition);
    expect(keys.length).toBeGreaterThan(0);
  });

  it("exhausts the fleet Tactical token", () => {
    const next = exhaustFleetTacticalToken(midGame4SeatView);
    const tactical = next.viewerFleet.generalActionTokens.find((token) => token.kind === "tactical");
    expect(tactical?.exhausted).toBe(true);
  });

  it("repairs one damage when legal", () => {
    const corvetteC = midGame4SeatView.viewerFleet.ships.find(
      (row) => row.displayName === "Corvette C",
    );
    expect(corvetteC).toBeDefined();
    const damaged = {
      ...midGame4SeatView,
      viewerFleet: {
        ...midGame4SeatView.viewerFleet,
        ships: midGame4SeatView.viewerFleet.ships.map((row) =>
          row.instanceId === corvetteC!.instanceId ? { ...row, damage: 2 } : row,
        ),
      },
    };
    const next = confirmTableTacticalRepair(damaged, {
      kind: "tacticalRepairConfirm",
      promptId: "test-repair",
      shipInstanceId: corvetteC!.instanceId,
      shipName: corvetteC!.displayName,
      damage: 2,
    });
    expect(next).not.toBeNull();
    const ship = next!.viewerFleet.ships.find((row) => row.instanceId === corvetteC!.instanceId);
    expect(ship?.damage).toBe(1);
    expect(
      next!.viewerFleet.generalActionTokens.find((token) => token.kind === "tactical")?.exhausted,
    ).toBe(true);
  });
});