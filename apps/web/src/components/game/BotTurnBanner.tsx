import { Typography } from "../Typography/Typography";
import styles from "./BotTurnBanner.module.css";

export interface BotTurnBannerProps {
  readonly seatLabel: string;
  readonly actionSummary: string;
}

/** One bot action at a time (`design-decisions.md` §2 presentation). */
export function BotTurnBanner({ seatLabel, actionSummary }: BotTurnBannerProps) {
  return (
    <div className={styles.banner} role="status" aria-live="polite">
      <Typography variant="overline" className={styles.kicker}>
        Rival action
      </Typography>
      <Typography variant="h6" className={styles.headline}>
        {seatLabel}
      </Typography>
      <Typography variant="body2" className={styles.detail}>
        {actionSummary}
      </Typography>
    </div>
  );
}