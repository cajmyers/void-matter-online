import { galleryDamageOverflow } from "../promptFixtures";
import { tableScenarioWithPrompt } from "./tableScenarioWithPrompt";

/** Forced overflow damage choice (`implementation-plan.md` §5.4 `damageChoice`, `LOT-3`). */
export const damageChoiceView = tableScenarioWithPrompt("damageChoice", {
  kind: "damageChoice",
  promptId: "damage-choice-overflow",
  headline: galleryDamageOverflow.headline,
  lead: galleryDamageOverflow.lead,
  canTakeCubes: galleryDamageOverflow.canTakeCubes,
  cubeLabel: galleryDamageOverflow.cubeLabel,
  componentLabel: galleryDamageOverflow.componentLabel,
});