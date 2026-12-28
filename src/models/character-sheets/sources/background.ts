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
  if (!background || !sheet.background) return;
  const origin = { id: background.id, kind: "background" } as const;

  for (const ability of new Set(background.ability_scores)) {
    const increase = sheet.background.ability_increases[ability];
    if (increase) {
      apply(
        {
          formula: String(increase),
          operation: "add",
          target: `abilities.${ability}.score`,
        },
        origin,
      );
    }
  }

  for (const skill of new Set(background.skill_proficiencies)) {
    apply(
      {
        formula: "1",
        operation: "alternative",
        target: `skills.${skill}.proficiency`,
      },
      origin,
    );
  }

  if (background.feat_id) {
    apply({ operation: "grant", target: "feats", value: background.feat_id }, origin);
  }
  if (background.tool_proficiency_id) {
    apply(
      {
        operation: "grant",

        target: "proficiencies.tool_ids",
        value: background.tool_proficiency_id,
      },
      origin,
    );
  }
}
