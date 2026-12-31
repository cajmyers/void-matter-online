import type { ActionTokenKind } from "../game/resources";
import type { ViewerActionTokenView } from "../../view/actionTokenView";
import { ActionTokenControl } from "../game/ActionTokenControl";
import { fleetDockActionTokenSize } from "./fleetDockActionTokenSize";
import styles from "./FleetGeneralActionTokens.module.css";

/** Trade (harvest / deliver cargo), Interact (Nexus purchases and tile activates), Tactical — any ship (`ACT-1`). */
export function FleetGeneralActionTokens({
  tokens,
  tradeDisabled = false,
  interactDisabled = false,
  tacticalDisabled = false,
  viewerActionsInactive = false,
  onGeneralActionPress,
}: {
  readonly tokens: readonly ViewerActionTokenView[];
  readonly tradeDisabled?: boolean;
  readonly interactDisabled?: boolean;
  readonly tacticalDisabled?: boolean;
  /** Not your turn (or you passed) — show fleet tokens disabled without mutating exhaustion. */
  readonly viewerActionsInactive?: boolean;
  readonly onGeneralActionPress?: (kind: ActionTokenKind) => void;
}) {
  if (tokens.length === 0) {
    return null;
  }
  return (
    <div className={styles.cluster} data-fleet-general-actions role="group" aria-label="Fleet-wide actions">
      {tokens.map((token, index) => (
          <ActionTokenControl
            key={`${token.kind}-${index}`}
            kind={token.kind}
            size={fleetDockActionTokenSize}
            exhausted={Boolean(
              viewerActionsInactive ||
                token.exhausted ||
                (token.kind === "trade" && tradeDisabled) ||
                (token.kind === "interact" && interactDisabled) ||
                (token.kind === "tactical" && tacticalDisabled),
            )}
            scope="fleet"
            dock
            onPress={() => onGeneralActionPress?.(token.kind)}
          />
        ))}
    </div>
  );
}