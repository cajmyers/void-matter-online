import { describe, expect, it } from "vitest";
import { laneUnitOffset, layoutShipsOnMap } from "./shipHexLaneLayout";

describe("shipHexLaneLayout", () => {
  it("centres a lone ship", () => {
    const laid = layoutShipsOnMap([{ q: 1, r: 0, seat: 1, instanceId: "a" }]);
    expect(laid[0]?.laneUnit).toBe(0);
  });

  it("splits two ships on the same hex", () => {
    const laid = layoutShipsOnMap([
      { q: 1, r: 0, seat: 1, instanceId: "a" },
      { q: 1, r: 0, seat: 2, instanceId: "b" },
    ]);
    expect(laid.find((row) => row.instanceId === "a")?.laneUnit).toBe(-1);
    expect(laid.find((row) => row.instanceId === "b")?.laneUnit).toBe(1);
  });

  it("spreads three ships evenly", () => {
    expect(laneUnitOffset(0, 3)).toBe(-1);
    expect(laneUnitOffset(1, 3)).toBe(0);
    expect(laneUnitOffset(2, 3)).toBe(1);
  });
});