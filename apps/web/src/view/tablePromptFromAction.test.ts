import { describe, expect, it } from "vitest";
import { tablePromptForAction } from "./tablePromptFromAction";

describe("tablePromptForAction", () => {
  it("does not map Move (board pick + confirm)", () => {
    expect(tablePromptForAction("move", { promptId: "p1", shipName: "Corvette A" })).toBeNull();
  });

  it("maps Tactical to chooseTacticalKind", () => {
    const prompt = tablePromptForAction("tactical", { promptId: "p2", shipName: "Corvette B" });
    expect(prompt?.kind).toBe("chooseTacticalKind");
  });

  it("does not map Trade (built from map + ship on table)", () => {
    expect(tablePromptForAction("trade", { promptId: "p3", shipName: "Corvette A" })).toBeNull();
  });

  it("does not map Interact (built from ships + hex on table)", () => {
    expect(tablePromptForAction("interact", { promptId: "p4", shipName: "Corvette A" })).toBeNull();
  });
});