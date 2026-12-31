import { describe, expect, it } from "vitest";
import { resourceIds } from "../components/game/resources";
import { centralNexusPassSupply, passSupplyAsResourceAmounts } from "./centralNexusPassSupply";

describe("centralNexusPassSupply", () => {
  it("starts with one of each resource type", () => {
    expect(centralNexusPassSupply).toHaveLength(resourceIds.length);
    expect(centralNexusPassSupply.map((row) => row.resource).sort()).toEqual([...resourceIds].sort());
    expect(centralNexusPassSupply.every((row) => row.amount === 1)).toBe(true);
  });

  it("passSupplyAsResourceAmounts omits depleted types", () => {
    const amounts = passSupplyAsResourceAmounts({ tc: 0, h3: 1, pc: 1, qp: 0 });
    expect(amounts.map((row) => row.resource)).toEqual(["h3", "pc"]);
  });
});