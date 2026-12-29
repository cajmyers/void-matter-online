import { describe, expect, it } from "vitest";
import { buildChooseGeneralActionShipPrompt } from "./buildChooseGeneralActionShipPrompt";

describe("buildChooseGeneralActionShipPrompt", () => {
  it("lists eligible ships for the action kind", () => {
    const prompt = buildChooseGeneralActionShipPrompt("tactical", "p1", [
      { instanceId: "a", shipName: "Corvette A" },
      { instanceId: "c", shipName: "Corvette C" },
    ]);
    expect(prompt.kind).toBe("chooseGeneralActionShip");
    if (prompt.kind !== "chooseGeneralActionShip") {
      throw new Error("expected chooseGeneralActionShip");
    }
    expect(prompt.actionLabel).toBe("Tactical");
    expect(prompt.ships).toHaveLength(2);
  });
});