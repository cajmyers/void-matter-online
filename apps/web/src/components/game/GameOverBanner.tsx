import { Typography } from "../Typography/Typography";
import styles from "./GameOverBanner.module.css";

export interface GameOverBannerProps {
  readonly winnerLabel: string;
}

/** Third VM taken — immediate end (`implementation-plan.md` §5.4 `gameOver`). */
export function GameOverBanner({ winnerLabel }: GameOverBannerProps) {
  return (
    <div className={styles.banner} role="status">
      <Typography variant="overline" className={styles.kicker}>
        Game over
      </Typography>
      <Typography variant="h5" className={styles.headline}>
        {winnerLabel} wins
      </Typography>
      <Typography variant="body2" className={styles.detail}>
        Three Void Matter redeemed — the game ends immediately.
      </Typography>
    </div>
  );
}