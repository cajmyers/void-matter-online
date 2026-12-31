import { playerShips } from "@void-matter/content";
import { galleryCrewCardsById } from "../fixtures/zoneFixtures";
import type { GameView } from "./gameView";
import { exhaustTokenAfterAction } from "./applyTableActionTokens";
import { deriveFleetShipStats } from "./fleetShipStats";
import { ownerGalleryAssetCardsById } from "../fixtures/sectorAssetCards";
import { applyPoolPayment, poolCanPay, type PoolCostLine } from "./poolPayment";
import { recordTableDecision } from "./recordTableDecision";
import { crewMarketAfterRecruit } from "./tableMarketRefill";
import type { TablePromptView } from "./tablePromptView";

export function recruitCostLines(crewId: string): readonly PoolCostLine[] | null {
  const crew = galleryCrewCardsById[crewId];
  if (!crew) {
    return null;
  }
  return crew.costs.map((line) => ({ resource: line.resource, amount: line.amount }));
}

/** Pick step: only pool cost; berth is handled via replace crew (`design-decisions.md` Recruitment). */
export function recruitPickBlockReason(
  view: GameView,
  _shipInstanceId: string,
  crewId: string,
): "afford" | null {
  const payments = recruitCostLines(crewId);
  const pool = view.seats.find((row) => row.seat === view.viewerSeat)?.pool;
  if (!payments || !pool || !poolCanPay(pool, payments)) {
    return "afford";
  }
  return null;
}

export function buildRecruitStepAfterMarketPick(
  view: GameView,
  shipInstanceId: string,
  shipName: string,
  crewId: string,
  promptId: string,
): TablePromptView | null {
  if (!view.markets.crew.faceUpCrewIds.includes(crewId)) {
    return null;
  }
  if (!shipHasCrewSpace(view, shipInstanceId)) {
    const ship = view.viewerFleet.ships.find((row) => row.instanceId === shipInstanceId);
    if (!ship || ship.crewCatalogueIds.length === 0) {
      return {
        kind: "interactStub",
        promptId,
        shipInstanceId,
        shipName,
        headline: "No crew berth",
        lead: `${shipName} has no crew capacity and no crew to replace.`,
      };
    }
    return {
      kind: "interactRecruitReplaceCrew",
      promptId,
      shipInstanceId,
      shipName,
      incomingCrewId: crewId,
      outgoingCrewIds: [...ship.crewCatalogueIds],
    };
  }
  return buildRecruitPayPrompt(view, shipInstanceId, shipName, crewId, promptId);
}

export function shipHasCrewSpace(view: GameView, shipInstanceId: string): boolean {
  const ship = view.viewerFleet.ships.find((row) => row.instanceId === shipInstanceId);
  if (!ship) {
    return false;
  }
  const catalogue = playerShips.find((row) => row.id === ship.shipCatalogueId);
  if (!catalogue) {
    return false;
  }
  const stats = deriveFleetShipStats(catalogue, ship, ownerGalleryAssetCardsById);
  return stats.crewAssigned < stats.crewSlots;
}

export function buildRecruitPayPrompt(
  view: GameView,
  shipInstanceId: string,
  shipName: string,
  crewId: string,
  promptId: string,
  options?: { readonly replaceCrewCatalogueId?: string },
): TablePromptView | null {
  if (!view.markets.crew.faceUpCrewIds.includes(crewId)) {
    return null;
  }
  const payments = recruitCostLines(crewId);
  const crew = galleryCrewCardsById[crewId];
  if (!payments || !crew) {
    return null;
  }
  const pool = view.seats.find((row) => row.seat === view.viewerSeat)?.pool;
  if (!pool || !poolCanPay(pool, payments)) {
    return {
      kind: "interactStub",
      promptId,
      shipInstanceId,
      shipName,
      headline: "Cannot afford recruit",
      lead: `You need the printed recruit cost for ${crew.title} in your faction pool.`,
    };
  }
  return {
    kind: "payCost",
    promptId,
    headline: `Recruit ${crew.title}`,
    payments: payments.map((line) => ({ resource: line.resource, count: line.amount })),
    interactPurchase: {
      shipInstanceId,
      branch: {
        kind: "recruit",
        crewId,
        ...(options?.replaceCrewCatalogueId
          ? { replaceCrewCatalogueId: options.replaceCrewCatalogueId }
          : {}),
      },
    },
  };
}

export function buildRecruitPayPromptAfterReplace(
  view: GameView,
  shipInstanceId: string,
  shipName: string,
  crewId: string,
  replaceCrewCatalogueId: string,
  promptId: string,
): TablePromptView | null {
  const ship = view.viewerFleet.ships.find((row) => row.instanceId === shipInstanceId);
  if (!ship?.crewCatalogueIds.includes(replaceCrewCatalogueId)) {
    return null;
  }
  return buildRecruitPayPrompt(view, shipInstanceId, shipName, crewId, promptId, {
    replaceCrewCatalogueId,
  });
}

export function confirmTableRecruit(
  view: GameView,
  prompt: Extract<TablePromptView, { kind: "payCost" }>,
): GameView | null {
  const purchase = prompt.interactPurchase;
  if (!purchase || purchase.branch.kind !== "recruit") {
    return null;
  }
  const { shipInstanceId, branch } = purchase;
  const { crewId, replaceCrewCatalogueId } = branch;
  const ship = view.viewerFleet.ships.find((row) => row.instanceId === shipInstanceId);
  if (!ship) {
    return null;
  }
  if (replaceCrewCatalogueId && !ship.crewCatalogueIds.includes(replaceCrewCatalogueId)) {
    return null;
  }
  const berthAfterReplace =
    shipHasCrewSpace(view, shipInstanceId) ||
    (replaceCrewCatalogueId !== undefined && ship.crewCatalogueIds.includes(replaceCrewCatalogueId));
  if (!berthAfterReplace) {
    return null;
  }
  const payments = recruitCostLines(crewId);
  const poolRow = view.seats.find((row) => row.seat === view.viewerSeat);
  if (!payments || !poolRow || !poolCanPay(poolRow.pool, payments)) {
    return null;
  }
  if (!view.markets.crew.faceUpCrewIds.includes(crewId)) {
    return null;
  }

  recordTableDecision({
    promptId: prompt.promptId,
    payload: {
      kind: "recruitCrew",
      shipInstanceId,
      crewId,
      ...(replaceCrewCatalogueId ? { replaceCrewCatalogueId } : {}),
    },
  });

  return exhaustTokenAfterAction(
    {
      ...view,
      markets: {
        ...view.markets,
        crew: crewMarketAfterRecruit(view.markets.crew, crewId),
      },
      seats: view.seats.map((row) =>
        row.seat === view.viewerSeat ? { ...row, pool: applyPoolPayment(row.pool, payments) } : row,
      ),
      viewerFleet: {
        ...view.viewerFleet,
        ships: view.viewerFleet.ships.map((row) => {
          if (row.instanceId !== shipInstanceId) {
            return row;
          }
          const withoutReplace = replaceCrewCatalogueId
            ? row.crewCatalogueIds.filter((id) => id !== replaceCrewCatalogueId)
            : row.crewCatalogueIds;
          return { ...row, crewCatalogueIds: [...withoutReplace, crewId] };
        }),
      },
    },
    shipInstanceId,
    "interact",
    prompt.officerCrewCatalogueId,
  );
}