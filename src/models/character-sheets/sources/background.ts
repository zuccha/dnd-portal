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
  const background = sheet.background ? catalogue?.background.get(sheet.background.id) : undefined;
  if (background?.feat_id) {
    apply(
      { operation: "grant", target: "feats", value: background.feat_id },
      { id: background.id, kind: "background" },
    );
  }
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
