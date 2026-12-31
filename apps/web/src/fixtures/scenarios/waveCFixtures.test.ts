import { describe, expect, it } from "vitest";
import { loadTableScenario } from "./scenarioRegistry";
import { damageChoiceView } from "./damageChoice";
import { payment3for1View } from "./payment3for1";
import { reactionWindowView } from "./reactionWindow";

describe("wave C table prompt scenarios", () => {
  it("damageChoice shows forced overflow", () => {
    expect(damageChoiceView.pending?.kind).toBe("damageChoice");
    if (damageChoiceView.pending?.kind !== "damageChoice") {
      return;
    }
    expect(damageChoiceView.pending.canTakeCubes).toBe(false);
  });

  it("reactionWindow offers Decoy with exchange", () => {
    expect(reactionWindowView.pending?.kind).toBe("reactionYesNo");
    if (reactionWindowView.pending?.kind !== "reactionYesNo") {
      return;
    }
    expect(reactionWindowView.pending.reactionName).toBe("Decoy Launcher");
    expect(reactionWindowView.pending.exchange).toEqual({ need: "tc", substitute: "pc" });
  });

  it("payment3for1 shows payCost with exchange", () => {
    expect(payment3for1View.pending?.kind).toBe("payCost");
    if (payment3for1View.pending?.kind !== "payCost") {
      return;
    }
    expect(payment3for1View.pending.exchange).toBeDefined();
  });

  it("loads wave C scenarios through the registry", () => {
    for (const id of ["damageChoice", "reactionWindow", "payment3for1"] as const) {
      expect(loadTableScenario(id).scenarioId).toBe(id);
    }
  });
});