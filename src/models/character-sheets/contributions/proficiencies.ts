import { evaluateConditions } from "./conditions";
import type { ActiveSourceCatalogue } from "../../catalogue/catalogue";
import type { ProficiencyContribution } from "../character-sheet";
import type { ContributionOrigin } from "../contribution";
import type { FormulaValue } from "../formula";
import type { collectLevels } from "../sources/levels";
//------------------------------------------------------------------------------
// Compute Proficiencies
//------------------------------------------------------------------------------

export function computeProficiencies(
  entries: SourcedProficiency[],
  values: Record<string, FormulaValue>,
  classNotes: ReturnType<typeof collectLevels>["classNotes"],
  catalogue?: ActiveSourceCatalogue,
) {
  const contributions = evaluateConditions(entries, values);

  function collect<T extends string>(
    items: { operation: "grant" | "revoke"; origin: ContributionOrigin; value: T }[],
  ) {
    const active = new Map<T, ContributionOrigin[]>();
    for (const { operation, origin, value } of items) {
      if (operation === "revoke") active.delete(value);
      else active.set(value, [...(active.get(value) ?? []), origin]);
    }
    return Array.from(active, ([value, origins]) => ({ origins, value }));
  }

  const applied = contributions.filter((entry) => entry.status === "applied");
  return {
    ...classNotes,
    armor_types: collect(applied.filter((entry) => entry.target === "proficiencies.armor_types")),
    armors: collect(applied.filter((entry) => entry.target === "proficiencies.armor_ids")).map(
      (entry) => ({
        ...entry,
        resource: catalogue?.armor.get(entry.value),
      }),
    ),
    contributions,
    languages: collect(
      applied.filter((entry) => entry.target === "proficiencies.language_ids"),
    ).map((entry) => ({
      ...entry,
      resource: catalogue?.language.get(entry.value),
    })),
    tools: collect(applied.filter((entry) => entry.target === "proficiencies.tool_ids")).map(
      (entry) => ({
        ...entry,
        resource: catalogue?.tool.get(entry.value),
      }),
    ),
    weapon_types: collect(applied.filter((entry) => entry.target === "proficiencies.weapon_types")),
    weapons: collect(applied.filter((entry) => entry.target === "proficiencies.weapon_ids")).map(
      (entry) => ({
        ...entry,
        resource: catalogue?.weapon.get(entry.value),
      }),
    ),
  };
}

//------------------------------------------------------------------------------
// Sourced Proficiency
//------------------------------------------------------------------------------

type SourcedProficiency = ProficiencyContribution & { origin: ContributionOrigin };
