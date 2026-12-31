import type { OwnerGalleryAssetCard } from "../fixtures/sectorAssetCards";
import type { FleetShipView } from "./fleetView";
import { fleetInstallSpans, slotSizeToHalves } from "./fleetSlotHalves";

const corvetteCapacityHalves = 8;

export function shipCanInstallComponent(
  ship: FleetShipView,
  componentId: string,
  cardsById: Readonly<Record<string, OwnerGalleryAssetCard>>,
  capacityHalves = corvetteCapacityHalves,
): boolean {
  const card = cardsById[componentId];
  if (!card) {
    return false;
  }
  const slotSizeForId = (id: string) => cardsById[id]?.slotSize ?? 1;
  const spans = fleetInstallSpans(ship.installedComponentIds, slotSizeForId, capacityHalves);
  const used = spans.reduce((sum, span) => sum + span.spanHalves, 0);
  return used + slotSizeToHalves(card.slotSize) <= capacityHalves;
}