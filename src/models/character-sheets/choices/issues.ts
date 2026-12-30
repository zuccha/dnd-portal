import type { CharacterSheet } from "../character-sheet";
import type { GrantedFeat } from "../sources/collect";
import type { ResolvedChoice } from "./resolve";
import type { SheetCatalogue } from "./resources";

//------------------------------------------------------------------------------
// Choice Issue
//------------------------------------------------------------------------------

export type ChoiceIssue = {
  origin: "species" | "background" | "feat";
  path?: string;
} & (
  | { kind: "incomplete" | "invalid"; choice: ResolvedChoice["choice"] }
  | { kind: "missing" | "cycle" | "size" | "abilities" | "tool" | "equipment" }
);

//------------------------------------------------------------------------------
// Choice Issues
//------------------------------------------------------------------------------

export function choiceIssues(
  sheet: CharacterSheet,
  catalogue: SheetCatalogue | undefined,
  answers: ResolvedChoice[],
  variant: string | undefined,
  feats: GrantedFeat[],
) {
  const issues: ChoiceIssue[] = [];
  function collect(origin: ChoiceIssue["origin"], choices: ResolvedChoice[], path?: string) {
    for (const { choice, status } of choices) {
      if (status === "invalid" || status === "incomplete")
        issues.push({ choice, kind: status, origin, path });
    }
  }
  if (sheet.species && catalogue) {
    const species = catalogue.species.get(sheet.species.id);
    if (!species || species.is_abstract) issues.push({ kind: "missing", origin: "species" });
    else if (
      species.sizes.length > 1 &&
      (!sheet.species.size || !species.sizes.includes(sheet.species.size))
    )
      issues.push({ kind: "size", origin: "species" });
    collect("species", answers);
  }
  const draft = sheet.background;
  if (draft && catalogue) {
    const bg = catalogue.background.get(draft.id);
    if (!bg || bg.is_abstract) issues.push({ kind: "missing", origin: "background" });
    else {
      const abilities = [...new Set(bg.ability_scores)];
      if (
        abilities.reduce((n, key) => n + (draft.ability_increases[key] ?? 0), 0) !==
        Math.min(3, abilities.length * 2)
      )
        issues.push({ kind: "abilities", origin: "background" });
      if (bg.tool_proficiency_id && !variant) {
        const tool = catalogue.tool.get(bg.tool_proficiency_id);
        if (!tool || tool.is_abstract)
          issues.push({ kind: tool ? "tool" : "missing", origin: "background" });
      }
      for (const [i, group] of bg.starting_equipment.entries()) {
        const index = draft.equipment_indices[i];
        if (group.length > 1 && (index == null || !group[index]))
          issues.push({ kind: "equipment", origin: "background" });
      }
    }
  }
  for (const feat of feats) {
    if (feat.revoked) continue;
    let source = feat.origin;
    while (source.kind === "feat" && source.granted_by) source = source.granted_by;
    const origin = source.kind === "species" || source.kind === "background" ? source.kind : "feat";
    if (feat.error) issues.push({ kind: feat.error, origin, path: feat.path });
    else collect(origin, feat.choices, feat.path);
  }
  return issues;
}
