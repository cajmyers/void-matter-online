import type { SectorArtDeck } from "../components/game/assetCardArt";
import { catalogueAssetCardsForDeck } from "../fixtures/sectorAssetCards";
import type {
  CrewMarketZoneView,
  MissionMarketZoneView,
  SectorMarketZoneView,
} from "./marketZoneView";

function pickNextCatalogueId(deck: SectorArtDeck, used: ReadonlySet<string>): string | undefined {
  return catalogueAssetCardsForDeck(deck).find((row) => !used.has(row.catalogueId))?.catalogueId;
}

/** Face-up buy from a sector market (`DCK-1`). */
export function sectorMarketAfterFaceUpPurchase(
  sector: SectorMarketZoneView,
  purchasedCardId: string,
): SectorMarketZoneView {
  const faceUp = sector.faceUpCardIds.filter((id) => id !== purchasedCardId);
  const discardCardIds = [purchasedCardId, ...(sector.discardCardIds ?? [])];
  let deckCount = sector.piles.deckCount;
  const used = new Set([...faceUp, ...discardCardIds]);
  const nextFaceUp = [...faceUp];
  while (nextFaceUp.length < 3 && deckCount > 0) {
    const nextId = pickNextCatalogueId(sector.sectorDeck, used);
    if (!nextId) {
      break;
    }
    nextFaceUp.push(nextId);
    used.add(nextId);
    deckCount -= 1;
  }
  return {
    ...sector,
    faceUpCardIds: nextFaceUp,
    piles: { deckCount, discardCount: discardCardIds.length },
    discardCardIds,
    discardTopCardId: discardCardIds[0],
  };
}

function pickNextId(catalogueIds: readonly string[], used: ReadonlySet<string>): string | undefined {
  return catalogueIds.find((id) => !used.has(id));
}

const crewCatalogueOrder = ["pilot", "merchant", "tactical", "scout"] as const;
const missionCatalogueOrder = [
  "syndicate-bust",
  "market-saturation",
  "blockade",
  "galactic-tour",
  "all-aboard",
  "resource-tycoon",
] as const;

export function crewMarketAfterRecruit(
  crew: CrewMarketZoneView,
  recruitedId: string,
): CrewMarketZoneView {
  const faceUp = crew.faceUpCrewIds.filter((id) => id !== recruitedId);
  const discardCardIds = [recruitedId, ...(crew.discardCardIds ?? [])];
  let deckCount = crew.piles.deckCount;
  const used = new Set([...faceUp, ...discardCardIds]);
  const nextFaceUp = [...faceUp];
  while (nextFaceUp.length < 4 && deckCount > 0) {
    const nextId = pickNextId(crewCatalogueOrder, used);
    if (!nextId) {
      break;
    }
    nextFaceUp.push(nextId);
    used.add(nextId);
    deckCount -= 1;
  }
  return {
    ...crew,
    faceUpCrewIds: nextFaceUp,
    piles: { deckCount, discardCount: discardCardIds.length },
    discardCardIds,
    discardTopCrewId: discardCardIds[0],
  };
}

export function missionMarketAfterCommission(
  mission: MissionMarketZoneView,
  missionId: string,
): MissionMarketZoneView {
  const faceUp = mission.faceUpMissionIds.filter((id) => id !== missionId);
  const discardCardIds = [missionId, ...(mission.discardCardIds ?? [])];
  let deckCount = mission.piles.deckCount;
  const used = new Set([...faceUp, ...discardCardIds]);
  const nextFaceUp = [...faceUp];
  while (nextFaceUp.length < 4 && deckCount > 0) {
    const nextId = pickNextId(missionCatalogueOrder, used);
    if (!nextId) {
      break;
    }
    nextFaceUp.push(nextId);
    used.add(nextId);
    deckCount -= 1;
  }
  return {
    ...mission,
    faceUpMissionIds: nextFaceUp,
    piles: { deckCount, discardCount: discardCardIds.length },
    discardCardIds,
    discardTopMissionId: discardCardIds[0],
  };
}