import type { TradeBlockedReason } from "./fleetShipTrade";

/** Player-facing copy when Trade cannot proceed (`design-decisions.md` Trade, `TRD-1`). */
export function tradeBlockedMessage(reason: TradeBlockedReason, planetName?: string): string {
  const at = planetName ? ` at ${planetName}` : "";
  switch (reason) {
    case "notOnPlanet":
      return "Trade only works on a planet. Move the ship onto a planet hex first.";
    case "opposingShips":
      return `Rival or enemy ships share this hex${at}. Trade, like Interact and Move, is blocked until the standoff ends (Evade, Attack, or they leave).`;
    case "marketsLocked":
      return `Supply and demand${at} are blocked by damage cubes. Market Shift removes one cube per game round during Maintenance.`;
    case "noCargoSpace":
      return `Cargo holds are full${at} and you have nothing matching demand to deliver in one Trade action.`;
    case "nothingToTrade":
      return `Nothing to trade here${at}: no matching cargo to deliver and no empty holds for supply (or supply is blocked).`;
  }
}