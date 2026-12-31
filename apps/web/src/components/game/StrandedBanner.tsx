import { Typography } from "../Typography/Typography";
import styles from "./StrandedBanner.module.css";

export interface StrandedBannerProps {
  readonly seatLabel: string;
}

/** Soft-lock detector surface (`CON-1`, `technical-proposal.md` §9.4). */
export function StrandedBanner({ seatLabel }: StrandedBannerProps) {
  return (
    <div className={styles.banner} role="alert">
      <Typography variant="overline" className={styles.kicker}>
        Stranded
      </Typography>
      <Typography variant="body1" className={styles.headline}>
        {seatLabel} cannot reach the Central Nexus
      </Typography>
      <Typography variant="body2" className={styles.detail}>
        No legal path from your Outer Rim Nexuses. Nexus Hop or orientation may help — flag this seat for review.
      </Typography>
    </div>
  );
}