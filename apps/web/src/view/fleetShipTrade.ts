import type { ResourceId } from "../components/game/resources";
import { axialKey } from "../components/hex/hexGeometry";
import { planetFixtures } from "../fixtures/tiles";
import type { FleetShipView } from "./fleetView";
import type { FleetShipStatsSummary } from "./fleetShipStats";
import type { MapHexView, ShipOnMapView } from "./mapView";
import type { SeatNumber } from "../components/game/resources";
import { isTradeOrInteractBlockedByOpposingShips } from "./fleetShipMove";

export type TradeBlockedReason =
  | "notOnPlanet"
  | "opposingShips"
  | "marketsLocked"
  | "noCargoSpace"
  | "nothingToTrade";

export interface TradeResourceCap {
  readonly resource: ResourceId;
  readonly maxPerAction: number;
}

export interface TradePlanetContext {
  readonly planetName: string;
  readonly q: number;
  readonly r: number;
  readonly hexKey: string;
  readonly supplyLocked: boolean;
  readonly demandLocked: boolean;
  readonly supply: readonly TradeResourceCap[];
  readonly demand: readonly TradeResourceCap[];
  readonly cargoFree: number;
  readonly cargoCounts: Readonly<Partial<Record<ResourceId, number>>>;
  readonly canHarvest: boolean;
  readonly canDeliver: boolean;
}

export interface TradeLegality {
  readonly legal: boolean;
  readonly reason?: TradeBlockedReason;
  readonly context?: TradePlanetContext;
}

function cargoCounts(resourceIds: readonly ResourceId[] | undefined): Partial<Record<ResourceId, number>> {
  const out: Partial<Record<ResourceId, number>> = {};
  if (!resourceIds) {
    return out;
  }
  for (const resource of resourceIds) {
    out[resource] = (out[resource] ?? 0) + 1;
  }
  return out;
}

function planetRowAt(map: readonly MapHexView[], q: number, r: number) {
  const hex = map.find((row) => row.q === q && row.r === r);
  if (!hex || hex.tile.kind !== "planet") {
    return null;
  }
  return { hex, tile: hex.tile };
}

/** Trade legality for the active ship on its hex (`design-decisions.md` Trade). */
export function tradeLegalityForShip(
  map: readonly MapHexView[],
  shipsOnMap: readonly ShipOnMapView[],
  ownerSeat: SeatNumber,
  ship: FleetShipView,
  stats: FleetShipStatsSummary,
): TradeLegality {
  const { q, r } = ship.mapPosition;
  if (isTradeOrInteractBlockedByOpposingShips(ship, shipsOnMap, ownerSeat)) {
    return { legal: false, reason: "opposingShips" };
  }
  const atPlanet = planetRowAt(map, q, r);
  if (!atPlanet) {
    return { legal: false, reason: "notOnPlanet" };
  }

  const catalogue = planetFixtures.find((row) => row.name === atPlanet.tile.planetName);
  if (!catalogue) {
    return { legal: false, reason: "notOnPlanet" };
  }

  const supplyLocked = (atPlanet.tile.lockedSupply ?? 0) > 0;
  const demandLocked = (atPlanet.tile.lockedDemand ?? 0) > 0;
  const cargoFree = Math.max(0, stats.cargo - stats.cargoAssigned);
  const counts = cargoCounts(ship.cargoResourceIds);
  const supply: TradeResourceCap[] = catalogue.supply.map((row) => ({
    resource: row.resource,
    maxPerAction: row.amount,
  }));
  const demand: TradeResourceCap[] = catalogue.demand.map((row) => ({
    resource: row.resource,
    maxPerAction: row.amount,
  }));

  const canDeliver =
    !demandLocked &&
    demand.some((row) => (counts[row.resource] ?? 0) > 0);
  /** Supply may be harvested in the same action after deliveries free hold slots. */
  const canHarvest = !supplyLocked && supply.length > 0 && (cargoFree > 0 || canDeliver);

  const context: TradePlanetContext = {
    planetName: atPlanet.tile.planetName,
    q,
    r,
    hexKey: axialKey(q, r),
    supplyLocked,
    demandLocked,
    supply,
    demand,
    cargoFree,
    cargoCounts: counts,
    canHarvest,
    canDeliver,
  };

  if (canHarvest || canDeliver) {
    return { legal: true, context };
  }
  if (supplyLocked && demandLocked) {
    return { legal: false, reason: "marketsLocked", context };
  }
  if (!supplyLocked && cargoFree === 0 && !canDeliver) {
    return { legal: false, reason: "noCargoSpace", context };
  }
  return { legal: false, reason: "nothingToTrade", context };
}

/** Hold slots available after deliver/harvest picks in one Trade action. */
export function tradeCargoSlotsAfterTrade(
  cargoFree: number,
  deliverTotal: number,
  harvestTotal: number,
): number {
  return cargoFree + deliverTotal - harvestTotal;
}

export function maxHarvestAmountForSupply(
  maxPerAction: number,
  cargoFree: number,
  deliverTotal: number,
  harvestTotal: number,
  currentHarvestOnRow: number,
): number {
  const otherHarvest = harvestTotal - currentHarvestOnRow;
  return Math.min(maxPerAction, Math.max(0, cargoFree + deliverTotal - otherHarvest));
}

export function isTradeTokenDisabled(
  map: readonly MapHexView[],
  shipsOnMap: readonly ShipOnMapView[],
  ownerSeat: SeatNumber,
  ship: FleetShipView,
  stats: FleetShipStatsSummary,
  tradeTokenExhausted: boolean,
): boolean {
  if (tradeTokenExhausted) {
    return true;
  }
  return !tradeLegalityForShip(map, shipsOnMap, ownerSeat, ship, stats).legal;
}