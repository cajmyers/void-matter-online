import type { TablePromptBase } from "./tablePromptView";

export function officerCrewFields(
  officerCrewCatalogueId?: string,
): Pick<TablePromptBase, "officerCrewCatalogueId"> {
  return officerCrewCatalogueId ? { officerCrewCatalogueId } : {};
}

export function fieldsFromActionPrompt(
  prompt: TablePromptBase,
): Pick<TablePromptBase, "officerCrewCatalogueId"> {
  return officerCrewFields(prompt.officerCrewCatalogueId);
}