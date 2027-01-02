import {
  computeStatistic,
  type ComputedStatistic,
  type StatisticContribution,
} from "../contribution";
import { conditionalGroups, type RegisterTarget } from "../contributions/conditions";
import { registerProficiencies } from "../contributions/proficiencies";
import { resolveRoll } from "../contributions/roll";
import { registerSpeedExemptions } from "../contributions/speed";
import {
  computeAlignment,
  defaultCarryingSize,
  resolveSize,
  resolveTraits,
} from "../contributions/traits";
import { equipmentValues } from "../equipment-variables";
import {
  compileFormula,
  type CompiledFormula,
  FormulaError,
  formulaDependencyOrder,
} from "../formula";
import { illuminationValues } from "../illumination";
import { armorPenalties, shieldBonus } from "../sources/armor";
import { allowedStatisticReferences, statistics, type CharacterStatistic } from "./definitions";
import type { CreatureSize } from "../../types/creature-size";
import type { CharacterSheet } from "../character-sheet";
import type { SheetCatalogue } from "../choices/resources";
import type { FormulaValue } from "../formula";
import type { collectContributions } from "../sources/collect";
import type { WeaponContext } from "../target-filters";

//------------------------------------------------------------------------------
// Carrying Capacity in Grams per Strength Point
//------------------------------------------------------------------------------

const carryingMultipliers: Record<CreatureSize, number> = {
  gargantuan: 60000,
  huge: 30000,
  large: 15000,
  medium: 7500,
  small: 7500,
  tiny: 3750,
};

//------------------------------------------------------------------------------
// Default Contributions
//------------------------------------------------------------------------------

export function defaultContributions() {
  const groups: Record<string, StatisticContribution[]> = {};
  for (const { default: formula, variable } of Object.values(statistics)) {
    groups[variable] =
      formula === undefined
        ? []
        : [{ formula, operation: "set_base", origin: { kind: "default" } }];
  }

  return groups;
}

//------------------------------------------------------------------------------
// Contribution Expressions
//------------------------------------------------------------------------------

function expressions(entry: StatisticContribution) {
  const sources: string[] = [];
  if (entry.condition !== undefined) sources.push(entry.condition);
  if ("formula" in entry && entry.operation !== "add_dice" && entry.operation !== "subtract_dice")
    sources.push(entry.formula);
  if (entry.operation === "add" && entry.maximum !== undefined) sources.push(entry.maximum);
  return sources;
}

//------------------------------------------------------------------------------
// Compile Dependency References
//------------------------------------------------------------------------------

function referencesFor(source: string, compiled: Map<string, CompiledFormula>) {
  const cached = compiled.get(source);
  if (cached) return cached.references;
  try {
    const formula = compileFormula(source, allowedStatisticReferences);
    compiled.set(source, formula);
    return formula.references;
  } catch (error) {
    // Invalid expressions are reported on their own contribution during evaluation.
    if (!(error instanceof FormulaError)) throw error;
    return [];
  }
}

//------------------------------------------------------------------------------
// Equipment Precedes Custom Contributions
//------------------------------------------------------------------------------

function insertEquipment<T extends StatisticContribution>(entries: T[], additions: T[]) {
  const index = entries.findIndex((entry) => entry.origin.kind === "custom");
  entries.splice(index < 0 ? entries.length : index, 0, ...additions);
}

//------------------------------------------------------------------------------
// Resolve Statistics
//------------------------------------------------------------------------------

export function resolveStatistics(
  sheet: CharacterSheet,
  { groups, traits, proficiencies, armor, exemptions }: ReturnType<typeof collectContributions>,
  catalogue?: SheetCatalogue,
) {
  const compiled = new Map<string, CompiledFormula>();
  const results: Record<string, ComputedStatistic> = {};
  const values: Record<string, FormulaValue> = {
    ...illuminationValues(sheet.illumination),
    ...equipmentValues(armor),
    "@level": sheet.levels.length,
  };
  const graph: Record<string, { references: string[]; resolve: () => void }> = {};

  function dependencies(sources: string[]) {
    return [...new Set(sources.flatMap((source) => referencesFor(source, compiled)))];
  }

  const register: RegisterTarget = (key, conditions, resolve, extra = []) => {
    graph[key] = { references: [...dependencies(conditions), ...extra], resolve };
  };
  const speedFlags = registerSpeedExemptions(exemptions, values, register);
  const computedProficiencies = registerProficiencies(proficiencies, values, register, catalogue);

  for (const { maximum, variable } of Object.values(statistics)) {
    const contributions = groups[variable]!.map((entry) =>
      entry.operation === "add" && maximum !== undefined && entry.maximum === undefined
        ? { ...entry, maximum }
        : entry,
    );
    const usesShield = variable === statistics.armor_class.variable && armor.shields.length > 0;
    const references = dependencies(
      contributions.flatMap((entry) => (entry.target_filters?.length ? [] : expressions(entry))),
    );
    if (usesShield) references.push("proficiencies.armor_types", "proficiencies.armor_ids");
    graph[variable] = {
      references,
      resolve() {
        if (usesShield) {
          const bonus = shieldBonus(armor.shields, computedProficiencies);
          if (bonus) insertEquipment(contributions, [bonus]);
        }
        const result = computeStatistic(
          { contributions },
          allowedStatisticReferences,
          values,
          compiled,
        );
        results[variable] = result;
        if (result.value !== undefined) values[variable] = result.value;
      },
    };
  }

  const { contributions: evaluatedTraits, group } = conditionalGroups(
    [defaultCarryingSize, ...traits],
    values,
    register,
  );
  const resolvedTraits: {
    alignment: ReturnType<typeof computeAlignment>;
    size: CreatureSize | null;
    carrying: CreatureSize | null;
  } = { alignment: null, carrying: null, size: null };
  group("alignment", (entries) => {
    resolvedTraits.alignment = computeAlignment(entries);
  });
  group("size", (entries) => {
    resolvedTraits.size = resolveSize(entries, "size", null);
  });
  group(
    "carrying_capacity.size",
    (entries) => {
      resolvedTraits.carrying = resolveSize(entries, "carrying_capacity.size", resolvedTraits.size);
    },
    ["size"],
  );
  graph["@carrying_multiplier"] = {
    references: ["carrying_capacity.size"],
    resolve() {
      if (resolvedTraits.carrying)
        values["@carrying_multiplier"] = carryingMultipliers[resolvedTraits.carrying];
    },
  };

  for (const key of formulaDependencyOrder(graph)) graph[key]!.resolve();

  function resultFor(target: CharacterStatistic) {
    return results[statistics[target].variable]!;
  }

  function withEquipment(
    target: CharacterStatistic,
    additions: StatisticContribution[],
    weaponContext?: WeaponContext,
  ) {
    if (!additions.length && !weaponContext) return resultFor(target);
    const contributions = [...groups[statistics[target].variable]!];
    insertEquipment(contributions, additions);
    const damage_type_id = additions.flatMap((entry) =>
      "damage_type_id" in entry && entry.damage_type_id ? [entry.damage_type_id] : [],
    )[0];
    return computeStatistic(
      { contributions, damage_type_id, weaponContext },
      allowedStatisticReferences,
      values,
      compiled,
    );
  }

  // Roll effects do not change numeric values used by training conditions.
  const { penalties, targets } = armorPenalties(armor.worn, computedProficiencies);
  if (penalties.length) {
    for (const target of targets) {
      const result = resultFor(target);
      insertEquipment(result.contributions, penalties);
      result.advantage = resolveRoll(result.contributions).advantage;
    }
  }

  const trait_contributions = resolveTraits(evaluatedTraits);
  return {
    proficiencies: computedProficiencies,
    resultFor,
    withEquipment,
    speedFlags,
    traits: {
      alignment: resolvedTraits.alignment,
      carrying_capacity: { size: resolvedTraits.carrying },
      size: resolvedTraits.size,
      trait_contributions,
    },
    values,
  };
}
