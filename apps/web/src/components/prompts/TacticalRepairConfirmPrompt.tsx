import { Button } from "../Button/Button";
import { PromptShell } from "./PromptShell";
import shared from "./promptShared.module.css";

export interface TacticalRepairConfirmPromptProps {
  readonly shipName: string;
  readonly damage: number;
  readonly onConfirm?: () => void;
  readonly onCancel?: () => void;
}

export function TacticalRepairConfirmPrompt({
  shipName,
  damage,
  onConfirm,
  onCancel,
}: TacticalRepairConfirmPromptProps) {
  return (
    <PromptShell
      fitContent
      title="Repair"
      headline={`${shipName}: remove 1 damage`}
      lead={`Ship has ${damage} damage. No opposing ships in this hex.`}
    >
      <div className={shared.actions}>
        <Button type="button" onClick={onConfirm}>
          Confirm repair
        </Button>
        <Button type="button" variant="text" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </PromptShell>
  );
}