import type { FactionPoolView } from "../components/game/FactionPoolCounts";
import type { ResourceId } from "../components/game/resources";

export interface PoolCostLine {
  readonly resource: ResourceId;
  readonly amount: number;
}

export function poolCanPay(pool: FactionPoolView, costs: readonly PoolCostLine[]): boolean {
  for (const { resource, amount } of costs) {
    if ((pool[resource] ?? 0) < amount) {
      return false;
    }
  }
  return true;
}

const factionPoolResources = ["tc", "h3", "pc", "qp"] as const satisfies readonly ResourceId[];

/** Resources the seat can spend for a 1-resource hop (`NEX-1`). */
export function poolResourcesAvailable(
  pool: FactionPoolView,
  minCount = 1,
): readonly ResourceId[] {
  return factionPoolResources.filter((resource) => (pool[resource] ?? 0) >= minCount);
}

export function poolCanPayHop(pool: FactionPoolView): boolean {
  return poolResourcesAvailable(pool, 1).length > 0;
}

export function applyPoolPayment(pool: FactionPoolView, costs: readonly PoolCostLine[]): FactionPoolView {
  const next = { ...pool };
  for (const { resource, amount } of costs) {
    next[resource] = next[resource] - amount;
  }
  return next;
}