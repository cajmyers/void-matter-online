import type { ViewerActionTokenView } from "../../view/actionTokenView";
import { ActionTokenControl } from "../game/ActionTokenControl";
import { fleetDockActionTokenSize } from "./fleetDockActionTokenSize";
import styles from "./FleetGeneralActionTokens.module.css";

/** Trade, Interact, Tactical — usable on any ship (`ACT-1`). */
export function FleetGeneralActionTokens({ tokens }: { readonly tokens: readonly ViewerActionTokenView[] }) {
  if (tokens.length === 0) {
    return null;
  }
  return (
    <div className={styles.cluster} role="group" aria-label="Fleet-wide actions">
      {tokens.map((token, index) => (
        <ActionTokenControl
          key={`${token.kind}-${index}`}
          kind={token.kind}
          size={fleetDockActionTokenSize}
          exhausted={token.exhausted}
          scope="fleet"
          dock
        />
      ))}
    </div>
  );
}