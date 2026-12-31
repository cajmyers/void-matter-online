import type { ResourceAmount } from "@void-matter/content";
import type { FactionPoolView } from "../components/game/FactionPoolCounts";
import { resourceIds, type ResourceId } from "../components/game/resources";

/** Central Nexus begins each round with 1 of each type; passers take one (`design-decisions.md` §7). */
export const centralNexusPassSupply: readonly ResourceAmount[] = resourceIds.map((resource) => ({
  resource,
  amount: 1,
}));

export function initialCentralNexusPassSupply(): FactionPoolView {
  return { tc: 1, h3: 1, pc: 1, qp: 1 };
}

export function availablePassPickResources(supply: FactionPoolView): readonly ResourceId[] {
  return resourceIds.filter((resource) => supply[resource] > 0);
}

/** Fixture bots take the first remaining type in catalogue order. */
export function fixtureBotPassPick(supply: FactionPoolView): ResourceId | null {
  return availablePassPickResources(supply)[0] ?? null;
}

/** Only types still in the Central Nexus pass supply (omits depleted types). */
export function passSupplyAsResourceAmounts(supply: FactionPoolView): readonly ResourceAmount[] {
  return resourceIds
    .filter((resource) => supply[resource] > 0)
    .map((resource) => ({ resource, amount: supply[resource] }));
}