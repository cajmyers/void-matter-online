import { useMemo } from "react";
import { Button } from "../../components/Button/Button";
import { CombatLog } from "../../components/game/CombatLog";
import { Typography } from "../../components/Typography/Typography";
import { VoidMatterLogo } from "../../components/game/VoidMatterLogo";
import { SpaceBackdrop } from "../../components/game/SpaceBackdrop";
import { combatViewFromHandoff } from "../../fixtures/scenarios/combatInProgress";
import { defaultCombatScenario } from "../../fixtures/scenarios/scenarioRegistry";
import { clearCombatEntryHandoff, readCombatEntryHandoff } from "../../view/combatEntry";
import styles from "./CombatPage.module.css";

export default function CombatPage() {
  const combatView = useMemo(() => {
    const handoff = readCombatEntryHandoff();
    if (handoff) {
      return combatViewFromHandoff(handoff);
    }
    return defaultCombatScenario();
  }, []);

  return (
    <div className={styles.page}>
      <header className={styles.hud}>
        <VoidMatterLogo />
        <Typography variant="subtitle1">
          Combat — {combatView.sectorLabel} · {combatView.initiatorShipName} · round{" "}
          {combatView.combatRound}
        </Typography>
        <Button
          type="button"
          variant="outlined"
          onClick={() => {
            clearCombatEntryHandoff();
            window.location.hash = "#/";
          }}
        >
          Return to table
        </Button>
      </header>
      <div className={styles.body}>
        <SpaceBackdrop />
        <div className={styles.panel}>
          <CombatLog rows={combatView.logRows} />
        </div>
      </div>
    </div>
  );
}