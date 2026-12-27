import type { ActiveSourceCatalogue } from "../../catalogue/catalogue";
import type { CharacterSheet } from "../character-sheet";
import type { ApplyContribution } from "./collect";

//------------------------------------------------------------------------------
// Collect Background
//------------------------------------------------------------------------------

export function collectBackground(
  sheet: CharacterSheet,
  apply: ApplyContribution,
  catalogue?: ActiveSourceCatalogue,
) {
  const background = sheet.background_id
    ? catalogue?.background.get(sheet.background_id)
    : undefined;
  if (background?.tool_proficiency_id) {
    apply(
      {
        operation: "grant",

        target: "proficiencies.tool_ids",
        value: background.tool_proficiency_id,
      },
      { id: background.id, kind: "background" },
    );
  }
}
