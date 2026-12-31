import { Button } from "../Button/Button";
import { PromptShell } from "./PromptShell";
import shared from "./promptShared.module.css";

export interface EvadeDestinationPromptProps {
  readonly shipName: string;
  readonly destinationLabel?: string;
  readonly canConfirm: boolean;
  readonly onConfirm?: () => void;
  readonly onCancel?: () => void;
}

export function EvadeDestinationPrompt({
  shipName,
  destinationLabel,
  canConfirm,
  onConfirm,
  onCancel,
}: EvadeDestinationPromptProps) {
  return (
    <PromptShell
      fitContent
      title="Evade"
      headline={canConfirm ? `${shipName} → ${destinationLabel}` : `${shipName}: choose adjacent hex`}
      lead={
        canConfirm
          ? "Confirm to evade one gated step (contest dice not wired yet)."
          : "Click a highlighted adjacent hex on the map."
      }
    >
      <div className={shared.actions}>
        <Button type="button" disabled={!canConfirm} onClick={onConfirm}>
          Confirm evade
        </Button>
        <Button type="button" variant="text" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </PromptShell>
  );
}