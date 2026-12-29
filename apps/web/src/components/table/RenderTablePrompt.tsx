import { ChooseGeneralActionShipPrompt } from "../prompts/ChooseGeneralActionShipPrompt";
import { ChooseInteractKindPrompt } from "../prompts/ChooseInteractKindPrompt";
import { ChooseTacticalKindPrompt } from "../prompts/ChooseTacticalKindPrompt";
import { PayCostPrompt } from "../prompts/PayCostPrompt";
import { MoveConfirmPrompt } from "../prompts/MoveConfirmPrompt";
import { PickHexPrompt } from "../prompts/PickHexPrompt";
import { TableOrientTilePrompt } from "../prompts/TableOrientTilePrompt";
import { TradeCargoPrompt } from "../prompts/TradeCargoPrompt";
import type { TablePromptView } from "../../view/tablePromptView";

export interface RenderTablePromptProps {
  readonly prompt: TablePromptView;
  readonly moveDestinationLabel?: string;
  readonly moveCanConfirm?: boolean;
  readonly onMoveConfirm?: () => void;
  readonly onMoveCancel?: () => void;
  readonly onTradeConfirm?: () => void;
  readonly onTradeCancel?: () => void;
  readonly onInteractCancel?: () => void;
  readonly onChooseGeneralActionShip?: (instanceId: string) => void;
  readonly onChooseGeneralActionShipHover?: (instanceId: string | null) => void;
  readonly onChooseGeneralActionShipCancel?: () => void;
  readonly orientSelectedRotationSteps?: number;
  readonly onOrientSelectRotation?: (steps: number) => void;
  readonly onOrientConfirm?: () => void;
  readonly onOrientCancel?: () => void;
}

/** Routes `TablePromptView` to gallery prompt components on the play table. */
export function RenderTablePrompt({
  prompt,
  moveDestinationLabel,
  moveCanConfirm = false,
  onMoveConfirm,
  onMoveCancel,
  onTradeConfirm,
  onTradeCancel,
  onInteractCancel,
  onChooseGeneralActionShip,
  onChooseGeneralActionShipHover,
  onChooseGeneralActionShipCancel,
  orientSelectedRotationSteps,
  onOrientSelectRotation,
  onOrientConfirm,
  onOrientCancel,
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
      return <ChooseTacticalKindPrompt shipName={prompt.shipName} kinds={prompt.kinds} />;
    case "chooseInteractKind":
      return (
        <ChooseInteractKindPrompt
          shipName={prompt.shipName}
          kinds={prompt.kinds}
          interactBlocked={prompt.interactBlocked}
          onCancel={onInteractCancel}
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
    case "payCost":
      return (
        <PayCostPrompt
          headline={prompt.headline}
          lead={prompt.lead}
          payments={prompt.payments}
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