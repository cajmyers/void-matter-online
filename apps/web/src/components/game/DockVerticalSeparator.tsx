import styles from "./DockVerticalSeparator.module.css";

/** Full-bleed vertical rule in horizontal dock rows (fleet bar). */
export function DockVerticalSeparator({ compact = false }: { readonly compact?: boolean }) {
  const className = [styles.slot, compact ? styles.slotCompact : ""].filter(Boolean).join(" ");
  return (
    <div className={className} role="presentation" aria-hidden>
      <div className={styles.line} />
    </div>
  );
}