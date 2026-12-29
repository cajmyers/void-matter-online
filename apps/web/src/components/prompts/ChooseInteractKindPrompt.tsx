import { Button } from "../Button/Button";
import { PromptShell } from "./PromptShell";
import shared from "./promptShared.module.css";

import { nexusInteractKinds } from "../../view/fleetShipInteract";

export { nexusInteractKinds };

export interface ChooseInteractKindPromptProps {
  readonly shipName?: string;
  readonly kinds?: readonly string[];
  readonly interactBlocked?: "opposingShips";
  readonly onCancel?: () => void;
}

/** Sub-prompt after spending Interact: Nexus purchases and other legal Interact kinds. */
export function ChooseInteractKindPrompt({
  shipName = "Corvette",
  kinds = nexusInteractKinds,
  interactBlocked,
  onCancel,
}: ChooseInteractKindPromptProps) {
  if (!interactBlocked && kinds.length === 0) {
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

  if (interactBlocked === "opposingShips") {
    return (
      <PromptShell
        fitContent
        title="Interact"
        headline={`${shipName}: Interact blocked`}
      >
        <div className={shared.actions}>
          <Button type="button" variant="text" onClick={onCancel}>
            Close
          </Button>
        </div>
      </PromptShell>
    );
  }
  return (
    <PromptShell fitContent title="Interact" headline={`${shipName}: Interact here`}>
      <div className={shared.actionsStacked}>
        {kinds.map((kind) => (
          <Button key={kind} type="button" variant="outlined">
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