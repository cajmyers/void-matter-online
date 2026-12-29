import type { ResourceId } from "../components/game/resources";
import type { PickHexPromptProps } from "../components/prompts/PickHexPrompt";
import type { FleetGeneralActionKind } from "./fleetGeneralActionEligibility";
import type { TradeBlockedReason, TradePlanetContext } from "./fleetShipTrade";

/** Pending economy prompt on the play table (`implementation-plan.md` §5.3). */
export interface TablePromptBase {
  readonly promptId: string;
}

export type TablePromptView =
  | (TablePromptBase & {
      readonly kind: "moveDestination";
      readonly shipInstanceId: string;
      readonly shipName: string;
      readonly reachableHexKeys: readonly string[];
      readonly moveBlocked?: "pinned";
    })
  | (TablePromptBase & {
      readonly kind: "pickHex";
      readonly mode: PickHexPromptProps["mode"];
      readonly title?: string;
      readonly headline?: string;
      readonly lead?: string;
      readonly shipName?: string;
    })
  | (TablePromptBase & {
      readonly kind: "chooseGeneralActionShip";
      readonly actionKind: FleetGeneralActionKind;
      readonly actionLabel: string;
      readonly ships: readonly { readonly instanceId: string; readonly shipName: string }[];
    })
  | (TablePromptBase & {
      readonly kind: "chooseTacticalKind";
      readonly shipName?: string;
      readonly kinds?: readonly string[];
    })
  | (TablePromptBase & {
      readonly kind: "chooseInteractKind";
      readonly shipName: string;
      readonly kinds?: readonly string[];
      readonly interactBlocked?: "opposingShips";
    })
  | (TablePromptBase & {
      readonly kind: "tradeCargo";
      readonly shipInstanceId: string;
      readonly shipName: string;
      readonly context?: TradePlanetContext;
      readonly tradeBlocked?: TradeBlockedReason;
    })
  | (TablePromptBase & {
      readonly kind: "payCost";
      readonly headline: string;
      readonly lead?: string;
      readonly payments: readonly { readonly resource: ResourceId; readonly count: number }[];
      readonly exchange?: { readonly need: ResourceId; readonly substitute: ResourceId };
    });