import { describe, expect, it } from "vitest";
import { midGame4SeatView } from "./midGame4Seat";
import {
  defaultTableScenario,
  loadCombatScenario,
  loadTableScenario,
  readyTableScenarioIds,
  tableScenarioCatalog,
  tableScenarioDefinition,
} from "./scenarioRegistry";
import { combatScenarioIds, tableScenarioIds } from "./scenarioIds";

describe("scenarioRegistry", () => {
  it("lists every §5.4 table scenario id in catalog order", () => {
    expect(tableScenarioCatalog.map((row) => row.id)).toEqual([...tableScenarioIds]);
  });

  it("loads midGame4Seat as the default table fixture", () => {
    expect(defaultTableScenario()).toEqual(midGame4SeatView);
    expect(loadTableScenario("midGame4Seat").scenarioId).toBe("midGame4Seat");
  });

  it("loads combatInProgress for the combat route default", () => {
    expect(loadCombatScenario().scenarioId).toBe("combatInProgress");
  });

  it("marks wave A and midGame4Seat ready", () => {
    expect(readyTableScenarioIds()).toEqual([
      "setup2Seat",
      "setup4Seat",
      "midGame2Seat",
      "midGame4Seat",
      "blockade",
      "tileOrientation",
      "damageChoice",
      "reactionWindow",
      "payment3for1",
      "botTurnPlayback",
      "maintenanceStep",
      "gameOver",
      "stranded",
    ]);
  });

  it("has no unimplemented table scenarios left in the catalog", () => {
    expect(readyTableScenarioIds()).toHaveLength(tableScenarioCatalog.length);
  });

  it("covers every combat scenario id", () => {
    for (const id of combatScenarioIds) {
      expect(() => loadCombatScenario(id)).not.toThrow();
    }
  });
});