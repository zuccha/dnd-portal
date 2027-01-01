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
        operation: "set_base_if_better",
        target: `skills.${skill}.proficiency`,
      },
      origin,
    );
  }

  if (background.feat_id) {
    apply({ operation: "grant", target: "feats", value: background.feat_id }, origin);
  }
  const toolId = background.tool_proficiency_id;
  if (!toolId) return;
  const tool = catalogue?.tool.get(toolId);
  if (!tool?.is_abstract) {
    apply({ operation: "grant", target: "proficiencies.tool_ids", value: toolId }, origin);
    return;
  }

  const selected = sheet.background.tool_variant_id;
  const variant = selected ? catalogue?.tool.get(selected) : undefined;
  if (!variant || variant.is_abstract || variant.parent_id !== toolId) return;
  apply({ operation: "grant", target: "proficiencies.tool_ids", value: variant.id }, origin);
  return variant.id;
}
