import { Button } from "../Button/Button";
import { ResourceCube } from "../game/ResourceCube";
import type { ResourceId } from "../game/resources";
import { resourceInfo } from "../game/resources";
import type { ViewerFleetView } from "../../view/fleetView";
import { countViewerReadyActionTokens } from "../../view/fleetActionTokens";
import { fleetDockPassSupplyCubeSize } from "./fleetDockActionTokenSize";
import styles from "./FleetTurnControls.module.css";

export interface FleetTurnControlsProps {
  readonly fleet: ViewerFleetView;
  readonly passPickResources: readonly ResourceId[];
  /** Not the viewer's turn — undo stays visible but disabled. */
  readonly undoDisabled?: boolean;
  readonly hasUndo?: boolean;
  /** Fixture: Pass advances the active bot instead of opening the viewer pass pick. */
  readonly fixtureBotPass?: boolean;
  readonly fixtureBotSeatLabel?: string;
  readonly onPass?: () => void;
  readonly onUndo?: () => void;
}

/** Pass and undo on the fleet rail — same row height as action tokens (`ACT-1`, `UX-1`). */
export function FleetTurnControls({
  fleet,
  passPickResources,
  undoDisabled = false,
  hasUndo = false,
  fixtureBotPass = false,
  fixtureBotSeatLabel = "Rival",
  onPass,
  onUndo,
}: FleetTurnControlsProps) {
  const readyTokens = countViewerReadyActionTokens(fleet);
  const supplyHint =
    passPickResources.length > 0
      ? `Central Nexus pass supply: ${passPickResources.map((resource) => resourceInfo[resource].code).join(", ")}.`
      : "Central Nexus pass supply is empty.";
  const passHint = fixtureBotPass
    ? `${fixtureBotSeatLabel} is taking their turn. Pass to advance (fixture — bot takes from supply). ${supplyHint}`
    : readyTokens === 0
      ? `Take 1 from Central Nexus pass supply. ${supplyHint} Final for this game round.`
      : `Exhausts ${readyTokens} ready token${readyTokens === 1 ? "" : "s"}, take 1 from Central Nexus. ${supplyHint} Final for this game round.`;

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
        <span className={styles.passLabel}>Pass</span>
        {passPickResources.length > 0 ? (
          <span className={styles.passSupply} aria-hidden="true">
            {passPickResources.map((resource) => (
              <span key={resource} className={styles.passSupplyIcon}>
                <ResourceCube resource={resource} size={fleetDockPassSupplyCubeSize} />
              </span>
            ))}
          </span>
        ) : null}
      </Button>
      <Button
        type="button"
        variant="outlined"
        className={styles.control}
        disabled={undoDisabled || !hasUndo}
        onClick={onUndo}
        title={
          undoDisabled
            ? "Undo is only available on your turn."
            : !hasUndo
              ? "Nothing to undo yet."
              : "Undo your last committed action on this turn (`UX-1`)."
        }
      >
        Undo
      </Button>
    </div>
  );
}