import type { GameView } from "./gameView";

/**
 * Per-action undo chain for the viewer's turn (`UX-1`): each push is the state before one commit;
 * pop restores one step. Cleared at turn end; hidden reveal / dice break the chain (`UX-2`) without blocking later pushes.
 */
export function pushTableUndoSnapshot(
  stack: readonly GameView[],
  snapshot: GameView,
): readonly GameView[] {
  return [...stack, snapshot];
}

export function popTableUndoSnapshot(stack: readonly GameView[]): {
  readonly stack: readonly GameView[];
  readonly prior: GameView | null;
} {
  if (stack.length === 0) {
    return { stack, prior: null };
  }
  const prior = stack[stack.length - 1];
  return { stack: stack.slice(0, -1), prior: prior ?? null };
}