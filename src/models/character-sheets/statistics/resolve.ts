import {
  computeStatistic,
  type ComputedStatistic,
  type StatisticContribution,
} from "../contribution";
import { computeTraits } from "../contributions/traits";
import {
  compileFormula,
  type CompiledFormula,
  FormulaError,
  formulaDependencyOrder,
} from "../formula";
import { illuminationValues, type Illumination } from "../illumination";
import { allowedStatisticReferences, statistics, type CharacterStatistic } from "./definitions";
import type { CreatureSize } from "../../types/creature-size";
import type { FormulaValue } from "../formula";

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
// Statistic Dependencies
//------------------------------------------------------------------------------

function collectDependencies(
  groups: Record<string, StatisticContribution[]>,
  compiled: Map<string, CompiledFormula>,
  sizeTraits: Parameters<typeof computeTraits>[0],
) {
  const graph: Record<string, { references: string[] }> = {};
  for (const { maximum, variable } of Object.values(statistics)) {
    const dependencies = new Set<string>();
    for (const entry of groups[variable]!) {
      if (entry.operation === "add" && maximum !== undefined) entry.maximum ??= maximum;
      for (const source of expressions(entry)) {
        for (const ref of referencesFor(source, compiled)) dependencies.add(ref);
      }
    }
    graph[variable] = { references: [...dependencies] };
  }

  graph["@carrying_multiplier"] = {
    references: sizeTraits.flatMap((entry) =>
      entry.condition ? referencesFor(entry.condition, compiled) : [],
    ),
  };
  return formulaDependencyOrder(graph);
}

//------------------------------------------------------------------------------
// Resolve Statistics
//------------------------------------------------------------------------------

export function resolveStatistics(
  groups: Record<string, StatisticContribution[]>,
  level: number,
  illumination: Illumination,
  traits: Parameters<typeof computeTraits>[0],
) {
  const compiled = new Map<string, CompiledFormula>();
  const results: Record<string, ComputedStatistic> = {};
  const values: Record<string, FormulaValue> = {
    ...illuminationValues(illumination),
    "@level": level,
  };
  const sizeTraits = traits.filter((entry) => entry.target !== "alignment");
  for (const key of collectDependencies(groups, compiled, sizeTraits)) {
    if (key === "@carrying_multiplier") {
      const { size } = computeTraits(sizeTraits, values).carrying_capacity;
      if (size) values[key] = carryingMultipliers[size];
      continue;
    }
    const result = computeStatistic(
      { contributions: groups[key]! },
      allowedStatisticReferences,
      values,
      compiled,
    );
    results[key] = result;
    if (result.value !== undefined) values[key] = result.value;
  }

  function resultFor(target: CharacterStatistic) {
    return results[statistics[target].variable]!;
  }

  return { resultFor, values };
}
