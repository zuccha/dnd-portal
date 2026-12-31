import {
  computeStatistic,
  type ComputedStatistic,
  type StatisticContribution,
} from "../contribution";
import { conditionalGroups, type RegisterTarget } from "../contributions/conditions";
import { registerProficiencies } from "../contributions/proficiencies";
import {
  computeAlignment,
  defaultCarryingSize,
  resolveSize,
  resolveTraits,
} from "../contributions/traits";
import {
  compileFormula,
  type CompiledFormula,
  FormulaError,
  formulaDependencyOrder,
} from "../formula";
import { illuminationValues } from "../illumination";
import { shieldBonus } from "../sources/shield";
import { allowedStatisticReferences, statistics, type CharacterStatistic } from "./definitions";
import type { CreatureSize } from "../../types/creature-size";
import type { CharacterSheet } from "../character-sheet";
import type { SheetCatalogue } from "../choices/resources";
import type { FormulaValue } from "../formula";
import type { collectContributions } from "../sources/collect";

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
      formula === undefined ? [] : [{ formula, operation: "set", origin: { kind: "default" } }];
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
// Resolve Statistics
//------------------------------------------------------------------------------

export function resolveStatistics(
  sheet: CharacterSheet,
  { groups, traits, proficiencies, shields }: ReturnType<typeof collectContributions>,
  catalogue?: SheetCatalogue,
) {
  const compiled = new Map<string, CompiledFormula>();
  const results: Record<string, ComputedStatistic> = {};
  const values: Record<string, FormulaValue> = {
    ...illuminationValues(sheet.illumination),
    "@level": sheet.levels.length,
  };
  const graph: Record<string, { references: string[]; resolve: () => void }> = {};

  function dependencies(sources: string[]) {
    return [...new Set(sources.flatMap((source) => referencesFor(source, compiled)))];
  }

  const register: RegisterTarget = (key, conditions, resolve, extra = []) => {
    graph[key] = { references: [...dependencies(conditions), ...extra], resolve };
  };
  const computedProficiencies = registerProficiencies(proficiencies, values, register, catalogue);

  for (const { maximum, variable } of Object.values(statistics)) {
    const contributions = groups[variable]!.map((entry) =>
      entry.operation === "add" && maximum !== undefined && entry.maximum === undefined
        ? { ...entry, maximum }
        : entry,
    );
    const usesShield = variable === statistics.armor_class.variable && shields.length > 0;
    const references = dependencies(contributions.flatMap(expressions));
    if (usesShield) references.push("proficiencies.armor_types", "proficiencies.armor_ids");
    graph[variable] = {
      references,
      resolve() {
        if (usesShield) {
          const bonus = shieldBonus(shields, computedProficiencies);
          if (bonus) {
            const index = contributions.findIndex((entry) => entry.origin.kind === "custom");
            contributions.splice(index < 0 ? contributions.length : index, 0, bonus);
          }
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

  const trait_contributions = resolveTraits(evaluatedTraits);
  return {
    proficiencies: computedProficiencies,
    resultFor,
    traits: {
      alignment: resolvedTraits.alignment,
      carrying_capacity: { size: resolvedTraits.carrying },
      size: resolvedTraits.size,
      trait_contributions,
    },
    values,
  };
}
