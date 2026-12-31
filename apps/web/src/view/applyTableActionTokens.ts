import type { ActionTokenKind } from "../components/game/resources";
import type { GameView } from "./gameView";
import { exhaustFleetInteractToken } from "./applyTableInteract";
import { exhaustFleetTacticalToken } from "./applyTableTactical";
import { exhaustFleetTradeToken } from "./applyTableTrade";

/** Exhaust one officer token on this ship (`ACT-1`). */
export function exhaustOfficerCrewToken(
  view: GameView,
  shipInstanceId: string,
  crewCatalogueId: string,
): GameView {
  return {
    ...view,
    viewerFleet: {
      ...view.viewerFleet,
      ships: view.viewerFleet.ships.map((ship) =>
        ship.instanceId === shipInstanceId
          ? {
              ...ship,
              crewTokenExhausted: {
                ...ship.crewTokenExhausted,
                [crewCatalogueId]: true,
              },
            }
          : ship,
      ),
    },
  };
}

export function exhaustShipMoveToken(view: GameView, shipInstanceId: string): GameView {
  return {
    ...view,
    viewerFleet: {
      ...view.viewerFleet,
      ships: view.viewerFleet.ships.map((ship) =>
        ship.instanceId === shipInstanceId ? { ...ship, moveTokenExhausted: true } : ship,
      ),
    },
  };
}

/** After a committed action: exhaust the officer token or the matching fleet / ship token. */
export function exhaustTokenAfterAction(
  view: GameView,
  shipInstanceId: string,
  kind: ActionTokenKind,
  officerCrewCatalogueId?: string,
): GameView {
  if (officerCrewCatalogueId) {
    return exhaustOfficerCrewToken(view, shipInstanceId, officerCrewCatalogueId);
  }
  switch (kind) {
    case "move":
      return exhaustShipMoveToken(view, shipInstanceId);
    case "trade":
      return exhaustFleetTradeToken(view);
    case "interact":
      return exhaustFleetInteractToken(view);
    case "tactical":
      return exhaustFleetTacticalToken(view);
    default: {
      const _exhaustive: never = kind;
      return _exhaustive;
    }
  }
}