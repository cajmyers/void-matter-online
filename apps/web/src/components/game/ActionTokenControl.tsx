import type { ActionTokenKind } from "./resources";
import { actionTokenAriaLabel } from "./actionTokenLabel";
import { ActionToken } from "./ActionToken";
import styles from "./ActionTokenControl.module.css";

export function ActionTokenControl({
  kind,
  exhausted = false,
  officer = false,
  size = 26,
  scope,
  onPress,
  dock = false,
  shipInstanceId,
  officerCrewCatalogueId,
}: {
  readonly kind: ActionTokenKind;
  readonly exhausted?: boolean;
  readonly officer?: boolean;
  readonly size?: number;
  readonly scope?: string;
  readonly onPress?: () => void;
  /** Slightly stronger chrome for the fleet dock bar. */
  readonly dock?: boolean;
  readonly shipInstanceId?: string;
  /** Officer token source (`ACT-1`); used to exhaust the correct token on commit. */
  readonly officerCrewCatalogueId?: string;
}) {
  const disabled = Boolean(exhausted);
  const ariaLabel = actionTokenAriaLabel(kind, disabled, { officer, scope });
  const className = [styles.control, dock ? styles.controlDock : ""].filter(Boolean).join(" ");
  return (
    <button
      type="button"
      className={className}
      disabled={disabled}
      aria-label={ariaLabel}
      title={ariaLabel}
      {...(!disabled && scope === "fleet"
        ? {
            "data-fleet-action-token": kind,
            ...(shipInstanceId ? { "data-fleet-action-ship": shipInstanceId } : {}),
          }
        : !disabled && shipInstanceId
          ? {
              "data-fleet-action-token": kind,
              "data-fleet-action-ship": shipInstanceId,
              ...(officerCrewCatalogueId ? { "data-fleet-action-crew": officerCrewCatalogueId } : {}),
            }
          : {})}
      onClick={(event) => {
        event.stopPropagation();
        if (!disabled) onPress?.();
      }}
    >
      <ActionToken kind={kind} exhausted={exhausted} officer={officer} size={size} decorative />
    </button>
  );
}