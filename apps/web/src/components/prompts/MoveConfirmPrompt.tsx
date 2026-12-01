import { Button } from "../Button/Button";
import { PromptShell } from "./PromptShell";
import shared from "./promptShared.module.css";

export interface MoveConfirmPromptProps {
  readonly shipName: string;
  readonly destinationLabel?: string;
  readonly canConfirm: boolean;
  readonly moveBlocked?: "pinned";
  readonly onConfirm?: () => void;
  readonly onCancel?: () => void;
}

/** Move sub-prompt after the player picks a highlighted hex on the board. */
export function MoveConfirmPrompt({
  shipName,
  destinationLabel,
  canConfirm,
  moveBlocked,
  onConfirm,
  onCancel,
}: MoveConfirmPromptProps) {
  const blockedLead =
    moveBlocked === "pinned"
      ? "This ship is pinned — Move is not legal. Use Tactical → Evade or Attack to act."
      : undefined;
  return (
    <PromptShell
      fitContent
      title="Move"
      headline={
        moveBlocked
          ? `${shipName}: Move blocked`
          : canConfirm
            ? `${shipName} → ${destinationLabel}`
            : `${shipName}: choose destination`
      }
      lead={
        blockedLead ??
        (canConfirm
          ? "Confirm to spend this ship's Move token (fixture — no engine yet)."
          : "Click a highlighted hex on the map. Other tiles are greyed out.")
      }
    >
      <div className={shared.actions}>
        <Button type="button" disabled={!canConfirm} onClick={onConfirm}>
          Confirm move
        </Button>
        <Button type="button" variant="text" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </PromptShell>
  );
}