import { Button } from "../Button/Button";
import { PromptShell } from "./PromptShell";
import shared from "./promptShared.module.css";

/** Kinds every ship can be offered when a Tactical token is spent (component extras are legal-actions only). */
const defaultTacticalKinds = ["Attack", "Evade", "Repair"] as const;

export const galleryTacticalKindsWithBeam = [...defaultTacticalKinds, "Beam Projector"] as const;

export interface ChooseTacticalKindPromptProps {
  readonly shipName?: string;
  readonly kinds?: readonly string[];
  readonly onPickKind?: (kind: string) => void;
  readonly onCancel?: () => void;
}

/** Sub-prompt after spending a Tactical token: Attack, Evade, Repair, and other tactical kinds. */
export function ChooseTacticalKindPrompt({
  shipName = "Corvette",
  kinds = defaultTacticalKinds,
  onPickKind,
  onCancel,
}: ChooseTacticalKindPromptProps) {
  return (
    <PromptShell fitContent title="Tactical action" headline={`${shipName}: choose action`}>
      <div className={shared.actionsStacked}>
        {kinds.map((kind) => (
          <Button key={kind} type="button" variant="outlined" onClick={() => onPickKind?.(kind)}>
            {kind}
          </Button>
        ))}
      </div>
      {onCancel ? (
        <div className={shared.actions}>
          <Button type="button" variant="text" onClick={onCancel}>
            Cancel
          </Button>
        </div>
      ) : null}
    </PromptShell>
  );
}