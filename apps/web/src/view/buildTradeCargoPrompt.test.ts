import { describe, expect, it } from "vitest";
import { midGame4SeatView } from "../fixtures/scenarios/midGame4Seat";
import { buildTradeCargoPrompt } from "./buildTradeCargoPrompt";

describe("buildTradeCargoPrompt", () => {
  it("returns blocked trade on Nexus", () => {
    const ship = midGame4SeatView.viewerFleet.ships.find((row) => row.instanceId === "seat1-corvette-a");
    expect(ship).toBeDefined();
    if (!ship) return;
    const prompt = buildTradeCargoPrompt(
      midGame4SeatView.map,
      midGame4SeatView.ships,
      midGame4SeatView.viewerSeat,
      ship,
      "t1",
    );
    expect(prompt?.kind).toBe("tradeCargo");
    if (prompt?.kind !== "tradeCargo") return;
    expect(prompt.tradeBlocked).toBe("notOnPlanet");
  });

  it("returns planet context for Corvette C on Aethel-9", () => {
    const ship = midGame4SeatView.viewerFleet.ships.find((row) => row.instanceId === "seat1-corvette-c");
    expect(ship).toBeDefined();
    if (!ship) return;
    const prompt = buildTradeCargoPrompt(
      midGame4SeatView.map,
      midGame4SeatView.ships,
      midGame4SeatView.viewerSeat,
      ship,
      "t2",
    );
    expect(prompt?.kind).toBe("tradeCargo");
    if (prompt?.kind !== "tradeCargo") return;
    expect(prompt.tradeBlocked).toBeUndefined();
    expect(prompt.context?.planetName).toBe("Aethel-9");
  });
});