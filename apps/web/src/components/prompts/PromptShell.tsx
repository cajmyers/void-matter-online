import type { ReactNode } from "react";
import { Panel } from "../Panel/Panel";
import { Typography } from "../Typography/Typography";
import styles from "./PromptShell.module.css";

export interface PromptShellProps {
  readonly title: string;
  readonly headline: string;
  readonly lead?: string;
  readonly hint?: string;
  /** Shrink panel to content (play-table dock); gallery defaults to full width. */
  readonly fitContent?: boolean;
  /** Wider dock panel for one detail-width card column (mission commission). */
  readonly fitContentMissionCard?: boolean;
  /** Stretch panel body so a nested scroll list can fill the playfield dock. */
  readonly fillVertical?: boolean;
  readonly children: ReactNode;
}

/** Docked prompt chrome for the table (`implementation-plan.md` §5.3). Fixtures set copy only. */
export function PromptShell({
  title,
  headline,
  lead,
  hint,
  fitContent = false,
  fitContentMissionCard = false,
  fillVertical = false,
  children,
}: PromptShellProps) {
  const shellClass = [
    styles.shell,
    fitContentMissionCard ? styles.fitContentMissionCard : fitContent ? styles.fitContent : undefined,
    fillVertical ? styles.shellFill : undefined,
  ]
    .filter(Boolean)
    .join(" ");
  const bodyClass = [styles.body, fillVertical ? styles.bodyFill : undefined].filter(Boolean).join(" ");
  return (
    <Panel title={title} className={shellClass}>
      <div className={bodyClass}>
        <Typography variant="h5" className={styles.headline}>
          {headline}
        </Typography>
        {lead ? (
          <Typography variant="body2" className={styles.lead}>
            {lead}
          </Typography>
        ) : null}
        {children}
        {hint ? (
          <Typography variant="caption" className={styles.hint}>
            {hint}
          </Typography>
        ) : null}
      </div>
    </Panel>
  );
}