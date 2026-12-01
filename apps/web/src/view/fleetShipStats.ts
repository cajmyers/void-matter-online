import type { PlayerShip } from "@void-matter/content";
import { parseAttackDiceCount, shouldShowAttackDice } from "../components/game/attackDieStats";
import { expandEnemyWeaponMounts, parseEnemyWeaponsLine } from "../components/game/enemyWeaponsLine";
import type { OwnerGalleryAssetCard } from "../fixtures/sectorAssetCards";
import type { ResourceId } from "../components/game/resources";
import type { FleetShipView } from "./fleetView";

/** Totals for the fleet panel (Stage 1c fixture slice; engine `deriveShip` later). */
export interface FleetShipStatsSummary {
  readonly speed: number;
  readonly hull: number;
  readonly cargo: number;
  readonly cargoAssigned: number;
  readonly crewSlots: number;
  readonly crewAssigned: number;
  readonly weaponCount: number;
  readonly damage: number;
}

/** Filled vs capacity (crew, cargo, hull damage cubes). */
export function formatFilledCapacity(filled: number, capacity: number): string {
  return `${filled}/${capacity}`;
}

/** Pad cargo holds for `CargoCapacityRow`: filled slots then empty. */
export function fleetCargoHoldSlots(
  capacity: number,
  resourceIds: readonly ResourceId[] | undefined,
): readonly (ResourceId | undefined)[] | undefined {
  if (!resourceIds?.length) {
    return undefined;
  }
  return Array.from({ length: capacity }, (_, index) => resourceIds[index]);
}

function sumComponentBonuses(
  installedComponentIds: readonly string[],
  cardsById: Readonly<Record<string, OwnerGalleryAssetCard>>,
): {
  readonly speedBonus: number;
  readonly cargoBonus: number;
  readonly crewSlotsBonus: number;
  readonly hullSlotsBonus: number;
  readonly installedWeaponCount: number;
} {
  let speedBonus = 0;
  let cargoBonus = 0;
  let crewSlotsBonus = 0;
  let hullSlotsBonus = 0;
  let installedWeaponCount = 0;

  for (const catalogueId of installedComponentIds) {
    const card = cardsById[catalogueId];
    if (!card) {
      continue;
    }
    if (card.speedBonus !== undefined) {
      speedBonus += card.speedBonus;
    }
    if (card.cargoBonus !== undefined && card.cargoBonus > 0) {
      cargoBonus += card.cargoBonus;
    }
    if (card.crewSlotsBonus !== undefined && card.crewSlotsBonus > 0) {
      crewSlotsBonus += card.crewSlotsBonus;
    }
    if (card.hullSlotsBonus !== undefined && card.hullSlotsBonus > 0) {
      hullSlotsBonus += card.hullSlotsBonus;
    }
    const diceCount = card.weapon?.diceCount ?? parseAttackDiceCount(card.statsLine);
    if (shouldShowAttackDice(card.category, card.statsLine, diceCount)) {
      installedWeaponCount += 1;
    }
  }

  return { speedBonus, cargoBonus, crewSlotsBonus, hullSlotsBonus, installedWeaponCount };
}

/** Base hull stats plus installed module bonuses (`technical-proposal.md` derived-ship placeholder). */
export function deriveFleetShipStats(
  catalogue: PlayerShip,
  ship: FleetShipView,
  cardsById: Readonly<Record<string, OwnerGalleryAssetCard>>,
): FleetShipStatsSummary {
  const bonuses = sumComponentBonuses(ship.installedComponentIds, cardsById);
  const baseWeaponMounts = expandEnemyWeaponMounts(parseEnemyWeaponsLine(catalogue.weaponsLine)).length;

  return {
    speed: catalogue.speed + bonuses.speedBonus,
    hull: catalogue.hull + bonuses.hullSlotsBonus,
    cargo: catalogue.cargo + bonuses.cargoBonus,
    cargoAssigned: ship.cargoResourceIds?.length ?? 0,
    crewSlots: catalogue.crewSlots + bonuses.crewSlotsBonus,
    crewAssigned: ship.crewCatalogueIds.length,
    weaponCount: baseWeaponMounts + bonuses.installedWeaponCount,
    damage: ship.damage,
  };
}

/** Two-line stat ribbon for fleet dock tabs (fits `--fleet-dock-row-height`). */
export function formatFleetShipTabStatsLines(stats: FleetShipStatsSummary): readonly [string, string] {
  const line1 = [
    `Spd ${stats.speed}`,
    `Hull ${formatFilledCapacity(stats.damage, stats.hull)}`,
    `Crg ${formatFilledCapacity(stats.cargoAssigned, stats.cargo)}`,
  ].join(" · ");
  const line2 = [
    `Crew ${formatFilledCapacity(stats.crewAssigned, stats.crewSlots)}`,
    `Wpn ${stats.weaponCount}`,
  ].join(" · ");
  return [line1, line2];
}

/** Full stats for aria labels (single phrase). */
export function formatFleetShipTabStats(stats: FleetShipStatsSummary): string {
  return formatFleetShipTabStatsLines(stats).join(" · ");
}