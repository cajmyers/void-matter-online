import type { ActionTokenKind } from "../components/game/resources";

/** One action token on the table (`ACT-1`). */
export interface ViewerActionTokenView {
  readonly kind: ActionTokenKind;
  readonly exhausted?: boolean;
}