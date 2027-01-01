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

//------------------------------------------------------------------------------
// Contribution
//------------------------------------------------------------------------------

const conditionalSchema = z.object({
  circumstance: i18nStringSchema.optional(),
  condition: z.string().trim().min(1).optional(),
  is_situational: z.boolean().optional(),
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
    operation: rollOperationSchema.extract(["advantage", "disadvantage"]),
  }),
  conditionalSchema.extend({
    formula: diceFormulaSchema,
    operation: rollOperationSchema.extract(["add_dice", "subtract_dice"]),
  }),
  expressionSchema.extend({
    operation: z.enum(["set_base", "set_base_if_better", "set_final", "set_final_if_better"]),
  }),
  expressionSchema.extend({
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
  status: "applied" | "condition_not_met" | "error" | "overridden" | "situational" | "superseded";
  value?: number;
};

//------------------------------------------------------------------------------
// Statistic
//------------------------------------------------------------------------------

export type Statistic = {
  best_value?: "max" | "min";
  contributions: readonly StatisticContribution[];
  maximum?: number;
};

//------------------------------------------------------------------------------
// Computed Statistic
//------------------------------------------------------------------------------

export type ComputedStatistic = {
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
    entry.preview = {
      ...resolveRoll(copies),
      value: resolveNumeric(copies, statistic.best_value, previewLimits),
    };
  }
  const roll = resolveRoll(contributions);
  return {
    ...roll,
    contributions,
    value: resolveNumeric(contributions, statistic.best_value, limits),
  };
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
