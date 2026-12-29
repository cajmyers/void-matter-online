import { Button } from "../Button/Button";
import { PromptShell } from "./PromptShell";
import shared from "./promptShared.module.css";

export interface ChooseGeneralActionShipPromptProps {
  readonly actionLabel: string;
  readonly ships: readonly { readonly instanceId: string; readonly shipName: string }[];
  readonly onPickShip?: (instanceId: string) => void;
  readonly onHoverShip?: (instanceId: string | null) => void;
  readonly onCancel?: () => void;
}

/** Pick which fleet ship spends a fleet-wide action token (`ACT-1`). */
export function ChooseGeneralActionShipPrompt({
  actionLabel,
  ships,
  onPickShip,
  onHoverShip,
  onCancel,
}: ChooseGeneralActionShipPromptProps) {
  return (
    <PromptShell fitContent title={actionLabel} headline={`${actionLabel}: choose a ship`}>
      <div className={shared.actionsStacked}>
        {ships.map((ship) => (
          <Button
            key={ship.instanceId}
            type="button"
            variant="outlined"
            onClick={() => onPickShip?.(ship.instanceId)}
            onPointerEnter={() => onHoverShip?.(ship.instanceId)}
            onPointerLeave={() => onHoverShip?.(null)}
          >
            {ship.shipName}
          </Button>
        ))}
      </div>
      <div className={shared.actions}>
        <Button type="button" variant="text" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </PromptShell>
  );
}