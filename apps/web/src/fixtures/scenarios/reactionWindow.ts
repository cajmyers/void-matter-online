import { galleryReactionDecoy } from "../promptFixtures";
import { tableScenarioWithPrompt } from "./tableScenarioWithPrompt";

/** Decoy Launcher with 3-for-1 when TC is short (`implementation-plan.md` §5.4 `reactionWindow`, `LOT-1`). */
export const reactionWindowView = tableScenarioWithPrompt("reactionWindow", {
  kind: "reactionYesNo",
  promptId: "reaction-decoy-launcher",
  reactionName: galleryReactionDecoy.reactionName,
  trigger: galleryReactionDecoy.trigger,
  cost: [...galleryReactionDecoy.cost],
  exchange: { need: "tc", substitute: "pc" },
});