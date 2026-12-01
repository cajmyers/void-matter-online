import { describe, expect, it } from "vitest";
import { nexusRimEdgeColours, nexusRimEdgeColoursForTile, nexusUpgradeMarketSeats } from "./nexusTileRim";

describe("nexusTileRim", () => {
  it("lists central Nexus sector markets (`MAP-4`)", () => {
    expect(nexusUpgradeMarketSeats({ kind: "nexusCentral" }, 4)).toEqual([1, 2, 3, 4]);
  });

  it("lists rim markets from tile seat and player count", () => {
    expect(nexusUpgradeMarketSeats({ kind: "nexusRim", seat: 2 }, 4)).toEqual([2]);
    expect(nexusUpgradeMarketSeats({ kind: "nexusRim", seat: 1 }, 2)).toEqual([1, 2]);
  });

  it("uses mid grey on the N4 Outer Rim Nexus", () => {
    const n4 = nexusRimEdgeColoursForTile({ kind: "nexusRim", seat: 4 }, 4);
    expect(n4).toHaveLength(6);
    expect(new Set(n4).size).toBe(1);
    expect(n4?.[0]).toBe("var(--game-nexus-rim-n4)");
  });

  it("uses a solid white rim on the Central Nexus", () => {
    const central = nexusRimEdgeColoursForTile({ kind: "nexusCentral" }, 4);
    expect(central).toHaveLength(6);
    expect(new Set(central).size).toBe(1);
    expect(central?.[0]).toBe("var(--palette-common-white)");
  });

  it("maps market seats to six rim strokes", () => {
    const one = nexusRimEdgeColours([2]);
    expect(one).toHaveLength(6);
    expect(new Set(one).size).toBe(1);
    expect(one[0]).toBe("var(--game-resource-h3)");

    const two = nexusRimEdgeColours([1, 2]);
    expect(two.slice(0, 3).every((colour) => colour === two[0])).toBe(true);
    expect(two.slice(3).every((colour) => colour === two[3])).toBe(true);
    expect(two[0]).not.toBe(two[3]);
  });
});