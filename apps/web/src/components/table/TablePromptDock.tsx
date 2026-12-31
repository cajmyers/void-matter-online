import { useEffect } from "react";
import { Button } from "../Button/Button";
import type { TablePromptView } from "../../view/tablePromptView";
import { RenderTablePrompt, type RenderTablePromptProps } from "./RenderTablePrompt";
import styles from "./TablePromptDock.module.css";

export function TablePromptDock({
  prompt,
  onDismiss,
  ...moveProps
}: {
  readonly prompt: TablePromptView | null | undefined;
  readonly onDismiss?: () => void;
} & Omit<RenderTablePromptProps, "prompt">) {
  useEffect(() => {
    if (!prompt || !onDismiss) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onDismiss();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onDismiss, prompt]);

  if (!prompt) {
    return null;
  }

  const tallDock =
    prompt.kind === "interactPickMission" ||
    prompt.kind === "interactPickUpgrade" ||
    prompt.kind === "interactPickCrew";
  const rootClass = [styles.root, tallDock ? styles.rootTall : undefined].filter(Boolean).join(" ");

  return (
    <div className={rootClass} data-table-prompt-dock aria-live="polite">
      <div
        className={styles.shell}
        role="region"
        aria-label="Pending action"
        data-block-board-wheel="true"
      >
        {onDismiss ? (
          <Button
            type="button"
            variant="text"
            className={styles.dismiss}
            onClick={onDismiss}
            aria-label="Dismiss prompt"
          >
            Close
          </Button>
        ) : null}
        <RenderTablePrompt prompt={prompt} {...moveProps} />
      </div>
    </div>
  );
}