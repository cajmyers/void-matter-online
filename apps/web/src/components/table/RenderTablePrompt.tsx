import { ChooseGeneralActionShipPrompt } from "../prompts/ChooseGeneralActionShipPrompt";
import { ChooseInteractKindPrompt } from "../prompts/ChooseInteractKindPrompt";
import { InteractPickCrewPrompt } from "../prompts/InteractPickCrewPrompt";
import { InteractRecruitReplaceCrewPrompt } from "../prompts/InteractRecruitReplaceCrewPrompt";
import { InteractPickMissionPrompt } from "../prompts/InteractPickMissionPrompt";
import { InteractPickUpgradePrompt } from "../prompts/InteractPickUpgradePrompt";
import { InteractStubPrompt } from "../prompts/InteractStubPrompt";
import { NexusHopConfirmPrompt } from "../prompts/NexusHopConfirmPrompt";
import { NexusHopDestinationPrompt } from "../prompts/NexusHopDestinationPrompt";
import type { NexusInteractKind } from "../../view/nexusInteractKind";
import type { SectorArtDeck } from "../game/assetCardArt";
import { ChooseTacticalKindPrompt } from "../prompts/ChooseTacticalKindPrompt";
import { EvadeDestinationPrompt } from "../prompts/EvadeDestinationPrompt";
import { TacticalRepairConfirmPrompt } from "../prompts/TacticalRepairConfirmPrompt";
import { PassPickResourcePrompt } from "../prompts/PassPickResourcePrompt";
import { DamageChoicePrompt } from "../prompts/DamageChoicePrompt";
import { PayCostPrompt } from "../prompts/PayCostPrompt";
import { ReactionYesNoPrompt } from "../prompts/ReactionYesNoPrompt";
import { MoveConfirmPrompt } from "../prompts/MoveConfirmPrompt";
import { PickHexPrompt } from "../prompts/PickHexPrompt";
import { TableOrientTilePrompt } from "../prompts/TableOrientTilePrompt";
import { TradeCargoPrompt } from "../prompts/TradeCargoPrompt";
import type { ResourceId } from "../game/resources";
import type { TradeConfirmPayload } from "../../view/applyTableTrade";
import type { TablePromptView } from "../../view/tablePromptView";

export interface RenderTablePromptProps {
  readonly prompt: TablePromptView;
  readonly moveDestinationLabel?: string;
  readonly moveCanConfirm?: boolean;
  readonly onMoveConfirm?: () => void;
  readonly onMoveCancel?: () => void;
  readonly nexusHopDestinationLabel?: string;
  readonly nexusHopCanContinue?: boolean;
  readonly onNexusHopDestinationContinue?: () => void;
  readonly onNexusHopConfirm?: (payResource: ResourceId) => void;
  readonly onTradeConfirm?: (payload: TradeConfirmPayload) => void;
  readonly onTradeCancel?: () => void;
  readonly onInteractCancel?: () => void;
  readonly onInteractPickKind?: (kind: NexusInteractKind) => void;
  readonly onInteractPickAnomaly?: () => void;
  readonly onInteractPickUpgrade?: (pick: {
    readonly sectorDeck: SectorArtDeck;
    readonly cardId: string;
  }) => void;
  readonly onInteractPickMission?: (missionId: string) => void;
  readonly onInteractPickCrew?: (crewId: string) => void;
  readonly onInteractRecruitReplaceCrew?: (replaceCrewCatalogueId: string) => void;
  readonly onInteractPayCost?: () => void;
  readonly onInteractStubClose?: () => void;
  readonly interactHeldMissionCount?: number;
  readonly onChooseGeneralActionShip?: (instanceId: string) => void;
  readonly onChooseGeneralActionShipHover?: (instanceId: string | null) => void;
  readonly onChooseGeneralActionShipCancel?: () => void;
  readonly orientSelectedRotationSteps?: number;
  readonly onOrientSelectRotation?: (steps: number) => void;
  readonly onOrientConfirm?: () => void;
  readonly onOrientCancel?: () => void;
  readonly onTacticalPickKind?: (kind: string) => void;
  readonly onTacticalCancel?: () => void;
  readonly evadeDestinationLabel?: string;
  readonly evadeCanConfirm?: boolean;
  readonly onEvadeConfirm?: () => void;
  readonly onEvadeCancel?: () => void;
  readonly onTacticalRepairConfirm?: () => void;
  readonly onTacticalRepairCancel?: () => void;
  readonly onPassPickResource?: (resource: ResourceId) => void;
  readonly onPassPickCancel?: () => void;
}

/** Routes `TablePromptView` to gallery prompt components on the play table. */
export function RenderTablePrompt({
  prompt,
  moveDestinationLabel,
  moveCanConfirm = false,
  onMoveConfirm,
  onMoveCancel,
  nexusHopDestinationLabel,
  nexusHopCanContinue = false,
  onNexusHopDestinationContinue,
  onNexusHopConfirm,
  onTradeConfirm,
  onTradeCancel,
  onInteractCancel,
  onInteractPickKind,
  onInteractPickAnomaly,
  onInteractPickUpgrade,
  onInteractPickMission,
  onInteractPickCrew,
  onInteractRecruitReplaceCrew,
  onInteractPayCost,
  onInteractStubClose,
  interactHeldMissionCount = 0,
  onChooseGeneralActionShip,
  onChooseGeneralActionShipHover,
  onChooseGeneralActionShipCancel,
  orientSelectedRotationSteps,
  onOrientSelectRotation,
  onOrientConfirm,
  onOrientCancel,
  onTacticalPickKind,
  onTacticalCancel,
  evadeDestinationLabel,
  evadeCanConfirm = false,
  onEvadeConfirm,
  onEvadeCancel,
  onTacticalRepairConfirm,
  onTacticalRepairCancel,
  onPassPickResource,
  onPassPickCancel,
}: RenderTablePromptProps) {
  switch (prompt.kind) {
    case "moveDestination":
      return (
        <MoveConfirmPrompt
          shipName={prompt.shipName}
          destinationLabel={moveDestinationLabel}
          canConfirm={moveCanConfirm}
          moveBlocked={prompt.moveBlocked}
          onConfirm={onMoveConfirm}
          onCancel={onMoveCancel}
        />
      );
    case "pickHex":
      return (
        <PickHexPrompt
          title={prompt.title ?? "Pick hex"}
          headline={prompt.headline ?? "Choose a hex"}
          lead={prompt.lead}
          mode={prompt.mode}
        />
      );
    case "chooseGeneralActionShip":
      return (
        <ChooseGeneralActionShipPrompt
          actionLabel={prompt.actionLabel}
          ships={prompt.ships}
          onPickShip={onChooseGeneralActionShip}
          onHoverShip={onChooseGeneralActionShipHover}
          onCancel={onChooseGeneralActionShipCancel}
        />
      );
    case "chooseTacticalKind":
      return (
        <ChooseTacticalKindPrompt
          shipName={prompt.shipName}
          kinds={prompt.kinds}
          onPickKind={onTacticalPickKind}
          onCancel={onTacticalCancel}
        />
      );
    case "evadeDestination":
      return (
        <EvadeDestinationPrompt
          shipName={prompt.shipName}
          destinationLabel={evadeDestinationLabel}
          canConfirm={evadeCanConfirm}
          onConfirm={onEvadeConfirm}
          onCancel={onEvadeCancel}
        />
      );
    case "tacticalRepairConfirm":
      return (
        <TacticalRepairConfirmPrompt
          shipName={prompt.shipName}
          damage={prompt.damage}
          onConfirm={onTacticalRepairConfirm}
          onCancel={onTacticalRepairCancel}
        />
      );
    case "chooseInteractKind":
      return (
        <ChooseInteractKindPrompt
          shipName={prompt.shipName}
          kinds={prompt.kinds}
          anomalyInteractLabel={prompt.anomalyInteractLabel}
          interactBlocked={prompt.interactBlocked}
          onPickKind={onInteractPickKind}
          onPickAnomaly={onInteractPickAnomaly}
          onCancel={onInteractCancel}
        />
      );
    case "interactPickUpgrade":
      return (
        <InteractPickUpgradePrompt
          shipName={prompt.shipName}
          options={prompt.options}
          fillPlayfield
          onConfirm={onInteractPickUpgrade}
          onCancel={onInteractCancel}
        />
      );
    case "interactPickMission":
      return (
        <InteractPickMissionPrompt
          shipName={prompt.shipName}
          missionIds={prompt.missionIds}
          heldCount={interactHeldMissionCount}
          fillPlayfield
          onConfirm={onInteractPickMission}
          onCancel={onInteractCancel}
        />
      );
    case "nexusHopDestination":
      return (
        <NexusHopDestinationPrompt
          shipName={prompt.shipName}
          destinationLabel={nexusHopDestinationLabel}
          canConfirm={nexusHopCanContinue}
          onConfirm={onNexusHopDestinationContinue}
          onCancel={onInteractCancel}
        />
      );
    case "nexusHopConfirm":
      return (
        <NexusHopConfirmPrompt
          shipName={prompt.shipName}
          destinationLabel={nexusHopDestinationLabel ?? "Outer Rim Nexus"}
          payResources={prompt.payResources}
          onConfirm={onNexusHopConfirm}
          onCancel={onInteractCancel}
        />
      );
    case "interactPickCrew":
      return (
        <InteractPickCrewPrompt
          shipName={prompt.shipName}
          options={prompt.options}
          fillPlayfield
          onConfirm={onInteractPickCrew}
          onCancel={onInteractCancel}
        />
      );
    case "interactRecruitReplaceCrew":
      return (
        <InteractRecruitReplaceCrewPrompt
          shipName={prompt.shipName}
          incomingCrewId={prompt.incomingCrewId}
          outgoingCrewIds={prompt.outgoingCrewIds}
          onConfirm={onInteractRecruitReplaceCrew}
          onCancel={onInteractCancel}
        />
      );
    case "interactStub":
      return (
        <InteractStubPrompt
          headline={prompt.headline}
          lead={prompt.lead}
          onClose={onInteractStubClose ?? onInteractCancel}
        />
      );
    case "tradeCargo":
      return (
        <TradeCargoPrompt
          shipName={prompt.shipName}
          context={prompt.context}
          tradeBlocked={prompt.tradeBlocked}
          onConfirm={onTradeConfirm}
          onCancel={onTradeCancel}
        />
      );
    case "passPickResource":
      return (
        <PassPickResourcePrompt
          pickResources={prompt.pickResources}
          onConfirm={onPassPickResource}
          onCancel={onPassPickCancel}
        />
      );
    case "payCost":
      return (
        <PayCostPrompt
          headline={prompt.headline}
          lead={prompt.lead}
          payments={prompt.payments}
          exchange={prompt.exchange}
          onPay={prompt.interactPurchase ? onInteractPayCost : undefined}
          onCancel={onInteractCancel}
        />
      );
    case "damageChoice":
      return (
        <DamageChoicePrompt
          headline={prompt.headline}
          lead={prompt.lead}
          canTakeCubes={prompt.canTakeCubes}
          cubeLabel={prompt.cubeLabel}
          componentLabel={prompt.componentLabel}
          hint={prompt.hint}
        />
      );
    case "reactionYesNo":
      return (
        <ReactionYesNoPrompt
          reactionName={prompt.reactionName}
          trigger={prompt.trigger}
          cost={prompt.cost}
          exchange={prompt.exchange}
        />
      );
    case "orientTile":
      return (
        <TableOrientTilePrompt
          shipName={prompt.shipName}
          entryEdge={prompt.entryEdge}
          tile={prompt.tile}
          rotationSteps={prompt.rotationSteps}
          selectedRotationSteps={orientSelectedRotationSteps ?? prompt.selectedRotationSteps}
          hexQ={prompt.hexQ}
          hexR={prompt.hexR}
          onSelectRotation={onOrientSelectRotation}
          onConfirm={onOrientConfirm}
          onCancel={onOrientCancel}
        />
      );
    default: {
      const _exhaustive: never = prompt;
      return _exhaustive;
    }
  }
}