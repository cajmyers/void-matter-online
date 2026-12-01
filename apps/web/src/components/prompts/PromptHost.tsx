import type { TablePromptView } from "../../view/tablePromptView";
import { RenderTablePrompt } from "../table/RenderTablePrompt";

/** Routes `GameView.pending` / table action sub-prompts on the play screen. */
export function PromptHost({ prompt }: { readonly prompt: TablePromptView }) {
  return <RenderTablePrompt prompt={prompt} />;
}