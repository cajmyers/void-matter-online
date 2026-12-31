import { Button } from "../Button/Button";
import { PromptShell } from "./PromptShell";
import shared from "./promptShared.module.css";

export interface NexusHopDestinationPromptProps {
  readonly shipName: string;
  readonly destinationLabel?: string;
  readonly canConfirm: boolean;
  readonly onConfirm?: () => void;
  readonly onCancel?: () => void;
}

export function NexusHopDestinationPrompt({
  shipName,
  destinationLabel,
  canConfirm,
  onConfirm,
  onCancel,
}: NexusHopDestinationPromptProps) {
  return (
    <PromptShell
      fitContent
      title="Nexus Hop"
      headline={
        canConfirm ? `${shipName} → ${destinationLabel}` : `${shipName}: choose Outer Rim Nexus`
      }
      lead={
        canConfirm
          ? undefined
          : "Click another Outer Rim Nexus on the map."
      }
    >
      <div className={shared.actions}>
        <Button type="button" disabled={!canConfirm} onClick={onConfirm}>
          Continue
        </Button>
        <Button type="button" variant="text" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </PromptShell>
  );
}