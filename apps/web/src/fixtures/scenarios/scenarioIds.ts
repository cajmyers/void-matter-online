/**
 * Stage 1d scenario ids (`implementation-plan.md` §5.4).
 * Stable for the toolbar, registry, and `GameView.scenarioId`.
 */

/** Fixtures loaded on `#/` (economy table). */
export const tableScenarioIds = [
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
] as const;

export type TableScenarioId = (typeof tableScenarioIds)[number];

/** Fixtures for `#/combat` (combat screen). */
export const combatScenarioIds = ["combatInProgress"] as const;

export type CombatScenarioId = (typeof combatScenarioIds)[number];

export const defaultTableScenarioId: TableScenarioId = "midGame4Seat";

export const defaultCombatScenarioId: CombatScenarioId = "combatInProgress";

export function isTableScenarioId(value: string): value is TableScenarioId {
  return (tableScenarioIds as readonly string[]).includes(value);
}

export function isCombatScenarioId(value: string): value is CombatScenarioId {
  return (combatScenarioIds as readonly string[]).includes(value);
}