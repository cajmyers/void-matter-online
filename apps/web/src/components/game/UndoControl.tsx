import { Button } from "../Button/Button";
import { Typography } from "../Typography/Typography";
import styles from "./UndoControl.module.css";

export interface UndoControlProps {
  readonly disabled?: boolean;
  readonly onUndo?: () => void;
}

export function UndoControl({ disabled = false, onUndo }: UndoControlProps) {
  return (
    <div className={styles.wrap}>
      <Button
        variant="outlined"
        disabled={disabled}
        onClick={onUndo}
        aria-describedby={disabled ? "undo-disabled-hint" : undefined}
      >
        Undo
      </Button>
      <span id={disabled ? "undo-disabled-hint" : undefined}>
        <Typography variant="caption" className={styles.hint}>
          {disabled
            ? "Nothing to undo on the chain (`UX-1`; chain may have broken at a reveal or dice, `UX-2`)."
            : "Undo your last committed action on this turn (`UX-1`)."}
        </Typography>
      </span>
    </div>
  );
}