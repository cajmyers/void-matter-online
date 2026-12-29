import type { Decision } from "./decision";

/** Stage 1c seam until the engine handles `Decision` (`implementation-plan.md` §5.0). */
export function recordTableDecision(decision: Decision): void {
  if (import.meta.env.DEV) {
    console.info("[table decision]", decision);
  }
}