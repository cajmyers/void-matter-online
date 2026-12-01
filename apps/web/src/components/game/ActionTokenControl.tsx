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
}: {
  readonly kind: ActionTokenKind;
  readonly exhausted?: boolean;
  readonly officer?: boolean;
  readonly size?: number;
  readonly scope?: string;
  readonly onPress?: () => void;
  /** Slightly stronger chrome for the fleet dock bar. */
  readonly dock?: boolean;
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
      onClick={(event) => {
        event.stopPropagation();
        onPress?.();
      }}
    >
      <ActionToken kind={kind} exhausted={exhausted} officer={officer} size={size} decorative />
    </button>
  );
}