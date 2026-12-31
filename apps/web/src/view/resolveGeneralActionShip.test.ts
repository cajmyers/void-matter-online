import { describe, expect, it } from "vitest";
import { resolveGeneralActionShip } from "./resolveGeneralActionShip";

describe("resolveGeneralActionShip", () => {
  it("returns the only eligible ship", () => {
    expect(resolveGeneralActionShip(new Set(["seat1-corvette-c"]), null)).toBe("seat1-corvette-c");
  });

  it("prefers the selected ship when it can take the action", () => {
    const eligible = new Set(["seat1-corvette-b", "seat1-corvette-c"]);
    expect(resolveGeneralActionShip(eligible, "seat1-corvette-c")).toBe("seat1-corvette-c");
  });

  it("requires a picker when several qualify and selection is missing or ineligible", () => {
    const eligible = new Set(["seat1-corvette-b", "seat1-corvette-c"]);
    expect(resolveGeneralActionShip(eligible, null)).toBeNull();
    expect(resolveGeneralActionShip(eligible, "seat1-corvette-a")).toBeNull();
  });
});