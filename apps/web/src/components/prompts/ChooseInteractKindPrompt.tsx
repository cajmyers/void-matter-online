import { Button } from "../Button/Button";
import type { NexusInteractKind } from "../../view/nexusInteractKind";
import { nexusInteractKindLabel } from "../../view/nexusInteractKind";
import { interactBlockedMessage } from "../../view/interactBlockedMessage";
import { PromptShell } from "./PromptShell";
import shared from "./promptShared.module.css";

export interface ChooseInteractKindPromptProps {
  readonly shipName?: string;
  readonly kinds?: readonly NexusInteractKind[];
  readonly anomalyInteractLabel?: string;
  readonly interactBlocked?: "opposingShips";
  readonly onPickKind?: (kind: NexusInteractKind) => void;
  readonly onPickAnomaly?: () => void;
  readonly onCancel?: () => void;
}

/** Sub-prompt after spending Interact: Nexus purchases and other legal Interact kinds. */
export function ChooseInteractKindPrompt({
  shipName = "Corvette",
  kinds = [],
  anomalyInteractLabel,
  interactBlocked,
  onPickKind,
  onPickAnomaly,
  onCancel,
}: ChooseInteractKindPromptProps) {
  if (interactBlocked === "opposingShips") {
    return (
      <PromptShell
        fitContent
        title="Interact"
        headline={`${shipName}: Interact blocked`}
        lead={interactBlockedMessage()}
      >
        <div className={shared.actions}>
          <Button type="button" variant="text" onClick={onCancel}>
            Close
          </Button>
        </div>
      </PromptShell>
    );
  }

  if (kinds.length === 0 && !anomalyInteractLabel) {
    return (
      <PromptShell
        fitContent
        title="Interact"
        headline={`${shipName}: nothing to Interact here`}
        lead="Planetary systems use Trade for cargo. Interact is for Nexus tiles and Anomaly effects."
      >
        {onCancel ? (
          <div className={shared.actions}>
            <Button type="button" variant="text" onClick={onCancel}>
              Close
            </Button>
          </div>
        ) : null}
      </PromptShell>
    );
  }

  return (
    <PromptShell fitContent title="Interact" headline={`${shipName}: Interact here`}>
      <div className={shared.actionsStacked}>
        {kinds.map((kind) => (
          <Button key={kind} type="button" variant="outlined" onClick={() => onPickKind?.(kind)}>
            {nexusInteractKindLabel[kind]}
          </Button>
        ))}
        {anomalyInteractLabel ? (
          <Button type="button" variant="outlined" onClick={onPickAnomaly}>
            {anomalyInteractLabel}
          </Button>
        ) : null}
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