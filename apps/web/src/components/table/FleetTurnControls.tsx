import { Button } from "../Button/Button";
import type { ViewerFleetView } from "../../view/fleetView";
import { countViewerReadyActionTokens } from "../../view/fleetActionTokens";
import styles from "./FleetTurnControls.module.css";

export interface FleetTurnControlsProps {
  readonly fleet: ViewerFleetView;
  readonly undoLocked?: boolean;
  readonly onPass?: () => void;
  readonly onUndo?: () => void;
}

/** Pass and undo on the fleet rail — same row height as action tokens (`ACT-1`, `UX-1`, `UX-2`). */
export function FleetTurnControls({ fleet, undoLocked = false, onPass, onUndo }: FleetTurnControlsProps) {
  const readyTokens = countViewerReadyActionTokens(fleet);
  const passHint =
    readyTokens === 0
      ? "Take 1 resource from the Central Nexus. Final for this game round."
      : `Exhausts ${readyTokens} ready token${readyTokens === 1 ? "" : "s"}, take 1 from the Central Nexus. Final for this game round.`;

  return (
    <div className={styles.cluster} role="group" aria-label="Turn controls">
      <Button
        type="button"
        variant="contained"
        colour="secondary"
        className={`${styles.control} ${styles.pass}`}
        onClick={onPass}
        title={passHint}
        aria-label={`Pass for game round. ${passHint}`}
      >
        Pass
      </Button>
      <Button
        type="button"
        variant="outlined"
        className={styles.control}
        disabled={undoLocked}
        onClick={onUndo}
        title={
          undoLocked
            ? "Undo locked after hidden information or dice this turn (`UX-2`)."
            : "Undo last action before a commit point (`UX-1`)."
        }
      >
        Undo
      </Button>
    </div>
  );
}