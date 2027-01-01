import { evaluateConditions } from "./conditions";
import type { CharacterDefense, DefenseContribution } from "../character-sheet";
import type { SheetCatalogue } from "../choices/resources";
import type { ContributionOrigin } from "../contribution";
import type { FormulaValue } from "../formula";
//------------------------------------------------------------------------------
// Compute Defenses
//------------------------------------------------------------------------------

export function computeDefenses(
  entries: (DefenseContribution & { origin: ContributionOrigin })[],
  values: Record<string, FormulaValue>,
  catalogue?: SheetCatalogue,
) {
  const defense_contributions = evaluateConditions(entries, values).map((entry) =>
    entry.status === "applied" && entry.is_situational
      ? { ...entry, status: "situational" as const }
      : entry,
  );
  const result: Record<DefenseContribution["target"], Record<string, CharacterDefense>> = {
    condition_defenses: {},
    damage_defenses: {},
  };
  const sources: Record<
    DefenseContribution["target"],
    Record<string, (typeof defense_contributions)[number]>
  > = { condition_defenses: {}, damage_defenses: {} };
  for (const entry of defense_contributions) {
    const { operation, status, target, value, except } = entry;
    if (status !== "applied") continue;
    const ids = value === "all" ? (catalogue?.defense_ids?.[target] ?? []) : [value];
    for (const id of ids) {
      if (value === "all" && except?.includes(id)) continue;
      if (operation === "revoke") {
        delete result[target][id];
        delete sources[target][id];
      } else {
        result[target][id] = operation;
        sources[target][id] = entry;
      }
    }
  }
  return { ...result, defense_contributions, defense_sources: sources };
}
