import { creatureAbilities, type CreatureAbility } from "../types/creature-ability";
import { statistics } from "./statistics/definitions";
import type { CharacterSheet } from "./character-sheet";

//------------------------------------------------------------------------------
// Base Ability Scores
//------------------------------------------------------------------------------

export function baseAbilityScores(base: CharacterSheet["base"]) {
  const indices = new Map<string, number>();
  base.forEach((entry, index) => {
    if (entry.operation === "set_base" && !entry.condition) indices.set(entry.target, index);
  });
  return creatureAbilities.map((ability) => {
    const target = `abilities.${ability}.score` as const;
    const index = indices.get(target) ?? -1;
    const entry = base[index];
    const value = entry && "formula" in entry ? entry.formula : statistics[target].default!;
    return { ability, index, target, value };
  });
}

//------------------------------------------------------------------------------
// Update Base Ability Scores
//------------------------------------------------------------------------------

export function updateBaseAbilityScores(
  base: CharacterSheet["base"],
  changes: Partial<Record<CreatureAbility, number>>,
) {
  const next = [...base];
  const missing: CharacterSheet["base"] = [];
  for (const { ability, index, target, value } of baseAbilityScores(base)) {
    const score = changes[ability];
    if (score === undefined || score === Number(value)) continue;
    const entry = { formula: String(score), operation: "set_base", target } as const;
    if (index < 0) missing.push(entry);
    else next[index] = entry;
  }
  return [...missing, ...next];
}
