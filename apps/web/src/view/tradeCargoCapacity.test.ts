import { describe, expect, it } from "vitest";
import { maxHarvestAmountForSupply, tradeCargoSlotsAfterTrade } from "./fleetShipTrade";

describe("trade cargo capacity in one action", () => {
  it("lets Aethel-9 deliver 1 QP then harvest 1 TC when hold is full", () => {
    const cargoFree = 0;
    const deliverTotal = 1;
    const harvestTotal = 0;
    expect(maxHarvestAmountForSupply(4, cargoFree, deliverTotal, harvestTotal, 0)).toBe(1);
    expect(tradeCargoSlotsAfterTrade(cargoFree, deliverTotal, 1)).toBe(0);
  });
});