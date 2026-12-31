import { playerShips } from "@void-matter/content";
import type { ResourceId } from "../components/game/resources";
import { ownerGalleryAssetCardsById } from "../fixtures/sectorAssetCards";
import type { GameView } from "./gameView";
import type { Decision } from "./decision";
import { deriveFleetShipStats } from "./fleetShipStats";
import {
  maxHarvestAmountForSupply,
  tradeCargoSlotsAfterTrade,
  tradeLegalityForShip,
  type TradePlanetContext,
} from "./fleetShipTrade";
import type { MapHexView, MapTileView } from "./mapView";
import { recordTableDecision } from "./recordTableDecision";
import type { TablePromptView } from "./tablePromptView";
import { exhaustTokenAfterAction } from "./applyTableActionTokens";

export interface TradeConfirmPayload {
  readonly harvest: Readonly<Partial<Record<ResourceId, number>>>;
  readonly deliver: Readonly<Partial<Record<ResourceId, number>>>;
}

function totalCounts(map: Readonly<Partial<Record<ResourceId, number>>>): number {
  return Object.values(map).reduce((sum, count) => sum + (count ?? 0), 0);
}

function normalizeCounts(
  map: Readonly<Partial<Record<ResourceId, number>>>,
): Partial<Record<ResourceId, number>> {
  const out: Partial<Record<ResourceId, number>> = {};
  for (const [resource, count] of Object.entries(map)) {
    const amount = count ?? 0;
    if (amount > 0) {
      out[resource as ResourceId] = amount;
    }
  }
  return out;
}

export function isTradeConfirmPayloadValid(
  payload: TradeConfirmPayload,
  context: TradePlanetContext,
): boolean {
  const harvest = normalizeCounts(payload.harvest);
  const deliver = normalizeCounts(payload.deliver);
  const harvestTotal = totalCounts(harvest);
  const deliverTotal = totalCounts(deliver);
  if (harvestTotal === 0 && deliverTotal === 0) {
    return false;
  }
  if (cargoSlotsAfter(context, deliverTotal, harvestTotal) < 0) {
    return false;
  }

  for (const resource of context.demand) {
    const amount = deliver[resource] ?? 0;
    const inCargo = context.cargoCounts[resource] ?? 0;
    if (amount > inCargo) {
      return false;
    }
    if (context.demandLocked && amount > 0) {
      return false;
    }
  }

  for (const resource of context.supply) {
    const current = harvest[resource] ?? 0;
    const max = context.supplyLocked
      ? 0
      : maxHarvestAmountForSupply(
          context.cargoFree,
          deliverTotal,
          harvestTotal,
          current,
        );
    if (current > max) {
      return false;
    }
    if (context.supplyLocked && current > 0) {
      return false;
    }
  }

  for (const [resource, amount] of Object.entries(deliver)) {
    if ((amount ?? 0) > 0 && !context.demand.includes(resource as ResourceId)) {
      return false;
    }
  }
  for (const [resource, amount] of Object.entries(harvest)) {
    if ((amount ?? 0) > 0 && !context.supply.includes(resource as ResourceId)) {
      return false;
    }
  }

  return true;
}

function cargoSlotsAfter(context: TradePlanetContext, deliverTotal: number, harvestTotal: number): number {
  return tradeCargoSlotsAfterTrade(context.cargoFree, deliverTotal, harvestTotal);
}

function applyCargoIds(
  cargo: readonly ResourceId[] | undefined,
  deliver: Partial<Record<ResourceId, number>>,
  harvest: Partial<Record<ResourceId, number>>,
): ResourceId[] {
  const next = [...(cargo ?? [])];
  for (const resource of ["tc", "h3", "pc", "qp"] as const) {
    let remove = deliver[resource] ?? 0;
    while (remove > 0) {
      const index = next.indexOf(resource);
      if (index === -1) {
        break;
      }
      next.splice(index, 1);
      remove -= 1;
    }
  }
  for (const resource of ["tc", "h3", "pc", "qp"] as const) {
    const add = harvest[resource] ?? 0;
    for (let index = 0; index < add; index += 1) {
      next.push(resource);
    }
  }
  return next;
}

function updatePlanetLocks(
  tile: Extract<MapTileView, { kind: "planet" }>,
  harvestTotal: number,
  deliverTotal: number,
): MapTileView {
  let lockedSupply = tile.lockedSupply ?? 0;
  let lockedDemand = tile.lockedDemand ?? 0;
  if (harvestTotal > 0) {
    lockedSupply += 2;
  }
  if (deliverTotal > 0) {
    lockedDemand += 2;
  }
  return {
    ...tile,
    ...(lockedSupply > 0 ? { lockedSupply } : {}),
    ...(lockedDemand > 0 ? { lockedDemand } : {}),
  };
}

export function exhaustFleetTradeToken(view: GameView): GameView {
  return {
    ...view,
    viewerFleet: {
      ...view.viewerFleet,
      generalActionTokens: view.viewerFleet.generalActionTokens.map((token) =>
        token.kind === "trade" ? { ...token, exhausted: true } : token,
      ),
    },
  };
}

export function confirmTableTrade(
  view: GameView,
  prompt: Extract<TablePromptView, { kind: "tradeCargo" }>,
  payload: TradeConfirmPayload,
): GameView | null {
  if (prompt.tradeBlocked || !prompt.context) {
    return null;
  }
  const ship = view.viewerFleet.ships.find((row) => row.instanceId === prompt.shipInstanceId);
  if (!ship) {
    return null;
  }
  const catalogue = playerShips.find((row) => row.id === ship.shipCatalogueId);
  if (!catalogue) {
    return null;
  }
  const stats = deriveFleetShipStats(catalogue, ship, ownerGalleryAssetCardsById);
  const legality = tradeLegalityForShip(view.map, view.ships, view.viewerSeat, ship, stats);
  if (!legality.legal || !legality.context) {
    return null;
  }
  const context = legality.context;
  if (!isTradeConfirmPayloadValid(payload, context)) {
    return null;
  }

  const harvest = normalizeCounts(payload.harvest);
  const deliver = normalizeCounts(payload.deliver);
  const harvestTotal = totalCounts(harvest);
  const deliverTotal = totalCounts(deliver);

  const newCargo = applyCargoIds(ship.cargoResourceIds, deliver, harvest);
  const poolSeat = view.seats.find((row) => row.seat === view.viewerSeat);
  if (!poolSeat) {
    return null;
  }
  const pool = { ...poolSeat.pool };
  for (const resource of ["tc", "h3", "pc", "qp"] as const) {
    const amount = deliver[resource] ?? 0;
    if (amount > 0) {
      pool[resource] = pool[resource] + amount;
    }
  }

  const map: MapHexView[] = view.map.map((hex) => {
    if (hex.q !== context.q || hex.r !== context.r || hex.tile.kind !== "planet") {
      return hex;
    }
    return {
      ...hex,
      tile: updatePlanetLocks(hex.tile, harvestTotal, deliverTotal),
    };
  });

  const decision: Decision = {
    promptId: prompt.promptId,
    payload: {
      kind: "tradeConfirm",
      shipInstanceId: prompt.shipInstanceId,
      planetName: context.planetName,
      harvest,
      deliver,
    },
  };
  recordTableDecision(decision);

  return exhaustTokenAfterAction(
    {
    ...view,
    map,
    seats: view.seats.map((row) =>
      row.seat === view.viewerSeat ? { ...row, pool } : row,
    ),
    viewerFleet: {
      ...view.viewerFleet,
      ships: view.viewerFleet.ships.map((row) =>
        row.instanceId === prompt.shipInstanceId
          ? { ...row, cargoResourceIds: newCargo.length > 0 ? newCargo : undefined }
          : row,
      ),
    },
    },
    prompt.shipInstanceId,
    "trade",
    prompt.officerCrewCatalogueId,
  );
}