import type { EdgeName } from "../components/hex/hexGeometry";
import type { ResourceId } from "../components/game/resources";
import type { PickHexPromptProps } from "../components/prompts/PickHexPrompt";
import type { SectorArtDeck } from "../components/game/assetCardArt";
import type { FleetGeneralActionKind } from "./fleetGeneralActionEligibility";
import type { NexusInteractKind } from "./nexusInteractKind";
import type { TradeBlockedReason, TradePlanetContext } from "./fleetShipTrade";
import type { MapTileView } from "./mapView";

export interface InteractPurchaseTarget {
  readonly shipInstanceId: string;
  readonly branch:
    | { readonly kind: "upgrade"; readonly sectorDeck: SectorArtDeck; readonly cardId: string }
    | {
        readonly kind: "recruit";
        readonly crewId: string;
        readonly replaceCrewCatalogueId?: string;
      };
}

/** Pending economy prompt on the play table (`implementation-plan.md` §5.3). */
export interface TablePromptBase {
  readonly promptId: string;
  /** Set when the chain started from an officer token on this ship (`ACT-1`). */
  readonly officerCrewCatalogueId?: string;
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
      readonly shipInstanceId: string;
      readonly shipName?: string;
      readonly kinds?: readonly string[];
    })
  | (TablePromptBase & {
      readonly kind: "evadeDestination";
      readonly shipInstanceId: string;
      readonly shipName: string;
      readonly destinationHexKeys: readonly string[];
    })
  | (TablePromptBase & {
      readonly kind: "tacticalRepairConfirm";
      readonly shipInstanceId: string;
      readonly shipName: string;
      readonly damage: number;
    })
  | (TablePromptBase & {
      readonly kind: "passPickResource";
      readonly pickResources: readonly ResourceId[];
    })
  | (TablePromptBase & {
      readonly kind: "chooseInteractKind";
      readonly shipInstanceId: string;
      readonly shipName: string;
      readonly kinds?: readonly NexusInteractKind[];
      readonly anomalyInteractLabel?: string;
      readonly interactBlocked?: "opposingShips";
    })
  | (TablePromptBase & {
      readonly kind: "interactPickUpgrade";
      readonly shipInstanceId: string;
      readonly shipName: string;
      readonly options: readonly {
        readonly sectorDeck: SectorArtDeck;
        readonly cardId: string;
        /** Pick step: cannot buy or install (`upgradePickBlockReason`). */
        readonly pickDisabled?: boolean;
        readonly pickDisabledReason?: "afford" | "slot";
      }[];
    })
  | (TablePromptBase & {
      readonly kind: "interactPickMission";
      readonly shipInstanceId: string;
      readonly shipName: string;
      readonly missionIds: readonly string[];
    })
  | (TablePromptBase & {
      readonly kind: "interactPickCrew";
      readonly shipInstanceId: string;
      readonly shipName: string;
      readonly options: readonly {
        readonly crewId: string;
        readonly pickDisabled?: boolean;
        readonly pickDisabledReason?: "afford";
      }[];
    })
  | (TablePromptBase & {
      readonly kind: "nexusHopDestination";
      readonly shipInstanceId: string;
      readonly shipName: string;
      readonly destinationHexKeys: readonly string[];
    })
  | (TablePromptBase & {
      readonly kind: "nexusHopConfirm";
      readonly shipInstanceId: string;
      readonly shipName: string;
      readonly destQ: number;
      readonly destR: number;
      readonly payResources: readonly ResourceId[];
    })
  | (TablePromptBase & {
      readonly kind: "interactRecruitReplaceCrew";
      readonly shipInstanceId: string;
      readonly shipName: string;
      readonly incomingCrewId: string;
      readonly outgoingCrewIds: readonly string[];
    })
  | (TablePromptBase & {
      readonly kind: "interactStub";
      readonly shipInstanceId: string;
      readonly shipName: string;
      readonly headline: string;
      readonly lead?: string;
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
      readonly interactPurchase?: InteractPurchaseTarget;
    })
  | (TablePromptBase & {
      readonly kind: "damageChoice";
      readonly headline: string;
      readonly lead: string;
      readonly canTakeCubes: boolean;
      readonly cubeLabel: string;
      readonly componentLabel: string;
      readonly hint?: string;
    })
  | (TablePromptBase & {
      readonly kind: "reactionYesNo";
      readonly reactionName: string;
      readonly trigger: string;
      readonly cost: readonly ResourceId[];
      readonly exchange?: { readonly need: ResourceId; readonly substitute: ResourceId };
    })
  | (TablePromptBase & {
      readonly kind: "orientTile";
      readonly shipInstanceId: string;
      readonly shipName: string;
      readonly originQ: number;
      readonly originR: number;
      readonly hexQ: number;
      readonly hexR: number;
      readonly entryEdge: EdgeName;
      readonly tile: MapTileView;
      readonly rotationSteps: readonly number[];
      readonly selectedRotationSteps: number;
      /** Evade onto face-down: exhaust Tactical on orient confirm, not Move. */
      readonly exhaustTacticalOnConfirm?: boolean;
    });