import { describe, expect, it } from "vitest";
import { axialKey } from "../components/hex/hexGeometry";
import type { MapHexView } from "./mapView";
import { reachableMoveHexKeys } from "./reachableMoveHexes";

describe("reachableMoveHexKeys", () => {
  it("lists gated neighbours within speed", () => {
    const map: readonly MapHexView[] = [
      {
        q: 0,
        r: 0,
        gates: ["R", "BL", "L"],
        tile: { kind: "planet", planetName: "Vulkan's Forge" },
      },
      {
        q: 1,
        r: 0,
        gates: ["L", "TR", "BL"],
        tile: { kind: "planet", planetName: "Aethel-9" },
      },
    ];
    const keys = reachableMoveHexKeys(map, { q: 0, r: 0 }, 1);
    expect(keys).toEqual([axialKey(1, 0)]);
  });
});