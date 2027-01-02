import { z } from "zod";
import { i18nStringSchema, type I18nString } from "~/i18n/i18n-string";
import { resolveNumeric } from "./contributions/numeric";
import { resolveRoll } from "./contributions/roll";
import {
  compileFormula,
  type CompiledFormula,
  type FormulaReferences,
  type FormulaValue,
} from "./formula.ts";
import { matchesTargetFilters, targetFiltersSchema, type WeaponContext } from "./target-filters";

//------------------------------------------------------------------------------
// Contribution
//------------------------------------------------------------------------------

const conditionalSchema = z.object({
  circumstance: i18nStringSchema.optional(),
  condition: z.string().trim().min(1).optional(),
  is_situational: z.boolean().optional(),
  target_filters: targetFiltersSchema.optional(),
});

const expressionSchema = conditionalSchema.extend({
  formula: z.string().trim().min(1),
});

//------------------------------------------------------------------------------
// Roll Operations
//------------------------------------------------------------------------------

export const rollOperationSchema = z.enum([
  "advantage",
  "disadvantage",
  "add_dice",
  "subtract_dice",
]);

//------------------------------------------------------------------------------
// Dice Formula
//------------------------------------------------------------------------------

export const diceFormulaSchema = z
  .string()
  .trim()
  .regex(/^[1-9]\d*d[1-9]\d*$/);

//------------------------------------------------------------------------------
// Contribution Schema
//------------------------------------------------------------------------------

export const contributionSchema = z.discriminatedUnion("operation", [
  conditionalSchema.extend({
    operation: z.enum(["advantage", "disadvantage", "note"]),
  }),
  conditionalSchema.extend({
    damage_type_id: z.uuid().optional(),
    formula: diceFormulaSchema,
    operation: rollOperationSchema.extract(["add_dice", "subtract_dice"]),
  }),
  expressionSchema.extend({
    operation: z.enum(["set_base", "set_base_if_better", "set_final", "set_final_if_better"]),
  }),
  expressionSchema.extend({
    damage_type_id: z.uuid().optional(),
    maximum: z.string().trim().min(1).optional(),
    operation: z.literal("add"),
  }),
]);

export type Contribution = z.infer<typeof contributionSchema>;

//------------------------------------------------------------------------------
// Contribution Origin
//------------------------------------------------------------------------------

export type ContributionOrigin =
  | { kind: "base" | "default" }
  | { class_id: string; kind: "level"; level: number }
  | {
      benefit_id?: string;
      circumstance?: I18nString;
      choice_id?: string;
      condition_formula?: string;
      grant_path?: string;
      granted_by?: ContributionOrigin;
      option_id?: string;
      id: string;
      kind: "background" | "custom" | "equipment" | "feat" | "feature" | "option" | "species";
    };

//------------------------------------------------------------------------------
// Statistic Contribution
//------------------------------------------------------------------------------

export type StatisticContribution = Contribution & {
  origin: ContributionOrigin;
  self?: Readonly<Record<string, FormulaValue>>;
};

//------------------------------------------------------------------------------
// Computed Contribution
//------------------------------------------------------------------------------

export type ComputedContribution = Contribution & {
  applied_amount?: number;
  error?: string;
  origin: ContributionOrigin;
  preview?: Omit<ComputedStatistic, "contributions">;
  status:
    | "applied"
    | "condition_not_met"
    | "error"
    | "filtered"
    | "overridden"
    | "situational"
    | "superseded";
  value?: number;
};

//------------------------------------------------------------------------------
// Statistic
//------------------------------------------------------------------------------

export type Statistic = {
  best_value?: "max" | "min";
  contributions: readonly StatisticContribution[];
  damage_type_id?: string;
  maximum?: number;
  weaponContext?: WeaponContext;
};

//------------------------------------------------------------------------------
// Computed Statistic
//------------------------------------------------------------------------------

export type ComputedStatistic = {
  additional_damage?: { damage_type_id: string; dice: string; value: number }[];
  advantage: "advantage" | "disadvantage" | undefined;
  contributions: ComputedContribution[];
  dice: string;
  value: number | undefined;
};

//------------------------------------------------------------------------------
// Compute Statistic
//------------------------------------------------------------------------------

// Inputs are already ordered: defaults, creation, acquired resources, then manual changes.
export function computeStatistic(
  statistic: Statistic,
  allowed: FormulaReferences = {},
  values: Readonly<Record<string, FormulaValue>> = {},
  compiled?: ReadonlyMap<string, CompiledFormula>,
): ComputedStatistic {
  const contributions: ComputedContribution[] = [];

  const limits = new Map<ComputedContribution, number>();
  for (const { self, ...definition } of statistic.contributions) {
    const entry: ComputedContribution = { ...definition, status: "superseded" };
    contributions.push(entry);
    if (
      entry.target_filters?.length &&
      !matchesTargetFilters(
        entry.target_filters,
        entry.origin,
        statistic.weaponContext,
        statistic.damage_type_id,
      )
    ) {
      entry.status = "filtered";
      continue;
    }
    try {
      const evaluate = createEvaluator(allowed, values, self, compiled);
      if (definition.condition !== undefined) {
        const active = evaluate(definition.condition);
        if (typeof active !== "boolean") throw new Error("Expected a boolean condition");
        if (!active) {
          entry.status = "condition_not_met";
          continue;
        }
      }

      if (entry.operation === "note") {
        entry.status = "applied";
        continue;
      }

      if (
        !("formula" in definition) ||
        definition.operation === "add_dice" ||
        definition.operation === "subtract_dice"
      )
        continue;
      const value = evaluate(definition.formula);
      if (typeof value !== "number") throw new Error("Expected a numeric contribution");
      entry.value = value;

      if (definition.operation === "add") {
        const maximum =
          definition.maximum === undefined ? statistic.maximum : evaluate(definition.maximum);
        if (maximum !== undefined && (typeof maximum !== "number" || !Number.isFinite(maximum)))
          throw new Error("Expected a numeric maximum");

        if (maximum !== undefined) limits.set(entry, maximum);
      }
    } catch (error) {
      entry.error = error instanceof Error ? error.message : String(error);
      entry.status = "error";
    }
  }

  for (const entry of contributions) {
    if (entry.is_situational && entry.status === "superseded") entry.status = "situational";
  }
  // The resolvers mutate statuses. Preview each situation independently of the others.
  for (const entry of contributions) {
    if (entry.status !== "situational") continue;
    const copies = contributions.map((c) => ({ ...c }));
    const previewLimits = new Map<ComputedContribution, number>();
    contributions.forEach((c, index) => {
      const copy = copies[index]!;
      if (c === entry) copy.status = "superseded";
      const limit = limits.get(c);
      if (limit !== undefined) previewLimits.set(copy, limit);
    });
    entry.preview = resolveValues(copies, statistic, previewLimits);
  }
  return { ...resolveValues(contributions, statistic, limits), contributions };
}

//------------------------------------------------------------------------------
// Resolve Values By Damage Type
//------------------------------------------------------------------------------

function resolveValues(
  entries: ComputedContribution[],
  statistic: Statistic,
  limits: Map<ComputedContribution, number>,
): Omit<ComputedStatistic, "contributions"> {
  const groups = new Map<string, ComputedContribution[]>();
  const primary = entries.filter((entry) => {
    if (
      !("damage_type_id" in entry) ||
      !entry.damage_type_id ||
      entry.damage_type_id === statistic.damage_type_id
    )
      return true;
    const group = groups.get(entry.damage_type_id) ?? [];
    group.push(entry);
    groups.set(entry.damage_type_id, group);
    return false;
  });
  const result = {
    ...resolveRoll(primary),
    value: resolveNumeric(primary, statistic.best_value, limits),
  };
  if (!groups.size) return result;
  const additional_damage = [];
  for (const [damage_type_id, group] of groups) {
    const { dice } = resolveRoll(group);
    // Extra damage has no ability modifier of its own.
    const zero: ComputedContribution = {
      formula: "0",
      operation: "set_base",
      origin: { kind: "base" },
      status: "superseded",
      value: 0,
    };
    const value = resolveNumeric([zero, ...group], undefined, limits) ?? 0;
    if (dice || value) additional_damage.push({ damage_type_id, dice, value });
  }
  return { ...result, additional_damage };
}

//------------------------------------------------------------------------------
// Evaluate with Local References
//------------------------------------------------------------------------------

function createEvaluator(
  allowed: FormulaReferences,
  values: Readonly<Record<string, FormulaValue>>,
  self: StatisticContribution["self"],
  compiled?: ReadonlyMap<string, CompiledFormula>,
) {
  return (source: string) => {
    const formula = compiled?.get(source) ?? compileFormula(source, allowed);
    const inputs: Record<string, FormulaValue> = {};
    for (const key of formula.references) {
      const local = key.startsWith("$self.");
      const context = local ? self : values;
      const name = local ? key.slice("$self.".length) : key;
      if (!context || !Object.hasOwn(context, name)) continue;
      const value = context[name];
      if (value !== undefined) inputs[key] = value;
    }
    return formula.evaluate(inputs);
  };
}
