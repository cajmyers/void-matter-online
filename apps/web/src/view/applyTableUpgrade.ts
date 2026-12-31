import type { SectorArtDeck } from "../components/game/assetCardArt";
import { ownerGalleryAssetCardsById } from "../fixtures/sectorAssetCards";
import type { GameView } from "./gameView";
import { exhaustTokenAfterAction } from "./applyTableActionTokens";
import { applyPoolPayment, poolCanPay, type PoolCostLine } from "./poolPayment";
import { recordTableDecision } from "./recordTableDecision";
import { shipCanInstallComponent } from "./shipInstallSpace";
import { sectorMarketAfterFaceUpPurchase } from "./tableMarketRefill";
import type { TablePromptView } from "./tablePromptView";

export function upgradeCostLines(cardId: string): readonly PoolCostLine[] | null {
  const card = ownerGalleryAssetCardsById[cardId];
  if (!card) {
    return null;
  }
  return card.costs.map((line) => ({ resource: line.resource, amount: line.amount }));
}

export type UpgradePickBlockReason = "afford" | "slot";

/** Why an upgrade market card cannot be chosen on the pick step (`DCK-1`). */
export function upgradePickBlockReason(
  view: GameView,
  shipInstanceId: string,
  cardId: string,
): UpgradePickBlockReason | null {
  const ship = view.viewerFleet.ships.find((row) => row.instanceId === shipInstanceId);
  if (!ship) {
    return "afford";
  }
  if (!shipCanInstallComponent(ship, cardId, ownerGalleryAssetCardsById)) {
    return "slot";
  }
  const payments = upgradeCostLines(cardId);
  const pool = view.seats.find((row) => row.seat === view.viewerSeat)?.pool;
  if (!payments || !pool || !poolCanPay(pool, payments)) {
    return "afford";
  }
  return null;
}

export function buildUpgradePayPrompt(
  view: GameView,
  shipInstanceId: string,
  shipName: string,
  sectorDeck: SectorArtDeck,
  cardId: string,
  promptId: string,
): TablePromptView | null {
  const ship = view.viewerFleet.ships.find((row) => row.instanceId === shipInstanceId);
  if (!ship) {
    return null;
  }
  if (!shipCanInstallComponent(ship, cardId, ownerGalleryAssetCardsById)) {
    return {
      kind: "interactStub",
      promptId,
      shipInstanceId,
      shipName,
      headline: "No upgrade slot",
      lead: "This ship has no free slot for that component. Discard an installed part during Upgrade, or pick a smaller card.",
    };
  }
  const payments = upgradeCostLines(cardId);
  const card = ownerGalleryAssetCardsById[cardId];
  if (!payments || !card) {
    return null;
  }
  const pool = view.seats.find((row) => row.seat === view.viewerSeat)?.pool;
  if (!pool || !poolCanPay(pool, payments)) {
    return {
      kind: "interactStub",
      promptId,
      shipInstanceId,
      shipName,
      headline: "Cannot afford upgrade",
      lead: `You need the printed cost for ${card.title} in your faction pool.`,
    };
  }
  return {
    kind: "payCost",
    promptId,
    headline: `Buy ${card.title}`,
    lead: `Pay from your faction pool, then install on ${shipName}.`,
    payments: payments.map((line) => ({ resource: line.resource, count: line.amount })),
    interactPurchase: {
      shipInstanceId,
      branch: { kind: "upgrade", sectorDeck, cardId },
    },
  };
}

export function confirmTableUpgradePurchase(
  view: GameView,
  prompt: Extract<TablePromptView, { kind: "payCost" }>,
): GameView | null {
  const purchase = prompt.interactPurchase;
  if (!purchase || purchase.branch.kind !== "upgrade") {
    return null;
  }
  const { shipInstanceId, branch } = purchase;
  const { sectorDeck, cardId } = branch;
  const ship = view.viewerFleet.ships.find((row) => row.instanceId === shipInstanceId);
  if (!ship || !shipCanInstallComponent(ship, cardId, ownerGalleryAssetCardsById)) {
    return null;
  }
  const payments = upgradeCostLines(cardId);
  const poolRow = view.seats.find((row) => row.seat === view.viewerSeat);
  if (!payments || !poolRow || !poolCanPay(poolRow.pool, payments)) {
    return null;
  }
  const sectorIndex = view.markets.sectors.findIndex((row) => row.sectorDeck === sectorDeck);
  if (sectorIndex === -1 || !view.markets.sectors[sectorIndex]?.faceUpCardIds.includes(cardId)) {
    return null;
  }

  const sector = view.markets.sectors[sectorIndex]!;
  const nextSector = sectorMarketAfterFaceUpPurchase(sector, cardId);
  const sectors = view.markets.sectors.map((row, index) => (index === sectorIndex ? nextSector : row));

  recordTableDecision({
    promptId: prompt.promptId,
    payload: { kind: "upgradePurchase", shipInstanceId, sectorDeck, cardId },
  });

  return exhaustTokenAfterAction(
    {
    ...view,
    markets: { ...view.markets, sectors },
    seats: view.seats.map((row) =>
      row.seat === view.viewerSeat ? { ...row, pool: applyPoolPayment(row.pool, payments) } : row,
    ),
    viewerFleet: {
      ...view.viewerFleet,
      ships: view.viewerFleet.ships.map((row) =>
        row.instanceId === shipInstanceId
          ? { ...row, installedComponentIds: [...row.installedComponentIds, cardId] }
          : row,
      ),
    },
    },
    shipInstanceId,
    "interact",
    prompt.officerCrewCatalogueId,
  );
}