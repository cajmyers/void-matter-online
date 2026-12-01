import type { PlayerShip } from "@void-matter/content";
import type { OwnerGalleryAssetCard } from "../fixtures/sectorAssetCards";
import { slotSizeToHalves } from "./fleetSlotHalves";
import { deriveFleetShipStats } from "./fleetShipStats";
import type { FleetShipView } from "./fleetView";

export interface FleetShipLegalityIssue {
  readonly code: "unknownComponent" | "upgradeOverCapacity" | "crewOverCapacity" | "hullOverCapacity" | "cargoOverCapacity";
  readonly message: string;
}

/** Fixture / view sanity checks until the engine owns loadout validation. */
export function fleetShipLegalityIssues(
  catalogue: PlayerShip,
  ship: FleetShipView,
  cardsById: Readonly<Record<string, OwnerGalleryAssetCard>>,
): readonly FleetShipLegalityIssue[] {
  const issues: FleetShipLegalityIssue[] = [];
  let upgradeHalvesUsed = 0;

  for (const catalogueId of ship.installedComponentIds) {
    const card = cardsById[catalogueId];
    if (!card) {
      issues.push({
        code: "unknownComponent",
        message: `${ship.instanceId}: unknown component "${catalogueId}"`,
      });
      continue;
    }
    upgradeHalvesUsed += slotSizeToHalves(card.slotSize);
  }

  if (upgradeHalvesUsed > catalogue.upgradeSlotsHalves) {
    issues.push({
      code: "upgradeOverCapacity",
      message: `${ship.instanceId}: ${upgradeHalvesUsed} half-slots installed, capacity ${catalogue.upgradeSlotsHalves}`,
    });
  }

  const stats = deriveFleetShipStats(catalogue, ship, cardsById);

  if (stats.crewAssigned > stats.crewSlots) {
    issues.push({
      code: "crewOverCapacity",
      message: `${ship.instanceId}: ${stats.crewAssigned} crew for ${stats.crewSlots} slots`,
    });
  }

  if (stats.damage > stats.hull) {
    issues.push({
      code: "hullOverCapacity",
      message: `${ship.instanceId}: ${stats.damage} damage exceeds ${stats.hull} hull slots`,
    });
  }

  const cargoCount = ship.cargoResourceIds?.length ?? 0;
  if (cargoCount > stats.cargo) {
    issues.push({
      code: "cargoOverCapacity",
      message: `${ship.instanceId}: ${cargoCount} cargo exceeds ${stats.cargo} capacity`,
    });
  }

  return issues;
}