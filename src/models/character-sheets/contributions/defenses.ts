import { evaluateConditions } from "./conditions";
import type { CharacterDefense, DefenseContribution } from "../character-sheet";
import type { ContributionOrigin } from "../contribution";
import type { FormulaValue } from "../formula";
//------------------------------------------------------------------------------
// Compute Defenses
//------------------------------------------------------------------------------

export function computeDefenses(
  entries: (DefenseContribution & { origin: ContributionOrigin })[],
  values: Record<string, FormulaValue>,
) {
  const defense_contributions = evaluateConditions(entries, values);
  const result: Record<DefenseContribution["target"], Record<string, CharacterDefense>> = {
    condition_defenses: {},
    damage_defenses: {},
  };
  for (const { operation, status, target, value } of defense_contributions) {
    if (status !== "applied") continue;
    if (operation === "revoke") delete result[target][value];
    else result[target][value] = operation;
  }
  return { ...result, defense_contributions };
}
