import type { GameView } from "./gameView";

export function exhaustFleetInteractToken(view: GameView): GameView {
  return {
    ...view,
    viewerFleet: {
      ...view.viewerFleet,
      generalActionTokens: view.viewerFleet.generalActionTokens.map((token) =>
        token.kind === "interact" ? { ...token, exhausted: true } : token,
      ),
    },
  };
}