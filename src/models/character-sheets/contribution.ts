import { z } from "zod";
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
  condition: z.string().trim().min(1).optional(),
});

const expressionSchema = conditionalSchema.extend({
  formula: z.string().trim().min(1),
});

export const rollOperationSchema = z.enum([
  "advantage",
  "disadvantage",
  "add_dice",
  "subtract_dice",
]);

export const contributionSchema = z.discriminatedUnion("operation", [
  conditionalSchema.extend({
    operation: rollOperationSchema.extract(["advantage", "disadvantage"]),
  }),
  conditionalSchema.extend({
    formula: z
      .string()
      .trim()
      .regex(/^[1-9]\d*d[1-9]\d*$/),
    operation: rollOperationSchema.extract(["add_dice", "subtract_dice"]),
  }),
  expressionSchema.extend({
    operation: z.enum(["set", "alternative", "override"]),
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
  status: "applied" | "condition_not_met" | "error" | "overridden" | "superseded";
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
  const dice: string[] = [];
  let advantage = false;
  let disadvantage = false;
  const additions: { entry: ComputedContribution; maximum: number | undefined; amount: number }[] =
    [];
  let base: { entry: ComputedContribution; value: number } | undefined;
  let override: ComputedContribution | undefined;
  const alternatives: { entry: ComputedContribution; value: number }[] = [];

  for (const { self, ...definition } of statistic.contributions) {
    const entry: ComputedContribution = { ...definition, status: "superseded" };
    contributions.push(entry);
    try {
      const evaluate = (source: string) => {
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
      if (definition.condition !== undefined) {
        const active = evaluate(definition.condition);
        if (typeof active !== "boolean") throw new Error("Expected a boolean condition");
        if (!active) {
          entry.status = "condition_not_met";
          continue;
        }
      }
      switch (definition.operation) {
        case "advantage":
        case "disadvantage":
          advantage ||= definition.operation === "advantage";
          disadvantage ||= definition.operation === "disadvantage";
          entry.status = "applied";
          continue;
        case "add_dice":
        case "subtract_dice":
          dice.push(`${definition.operation === "add_dice" ? "+" : "-"} ${definition.formula}`);
          entry.status = "applied";
          continue;
      }
      const value = evaluate(definition.formula);
      if (typeof value !== "number") throw new Error("Expected a numeric contribution");
      entry.value = value;
      switch (definition.operation) {
        case "set":
          base = { entry, value };
          break;
        case "alternative":
          alternatives.push({ entry, value });
          break;
        case "override":
          override = entry;
          break;
        case "add": {
          const maximum =
            definition.maximum === undefined ? statistic.maximum : evaluate(definition.maximum);
          if (maximum !== undefined && (typeof maximum !== "number" || !Number.isFinite(maximum)))
            throw new Error("Expected a numeric maximum");
          additions.push({ amount: value, entry, maximum });
          break;
        }
      }
    } catch (error) {
      entry.error = error instanceof Error ? error.message : String(error);
      entry.status = "error";
    }
  }

  const roll = {
    advantage: advantage === disadvantage ? undefined : advantage ? "advantage" : "disadvantage",
    dice: dice.join(" "),
  } as const;

  if (override) {
    for (const entry of contributions) {
      if (entry.status === "superseded") entry.status = "overridden";
    }
    override.status = "applied";
    return { ...roll, contributions, value: override.value };
  }

  for (const candidate of alternatives) {
    if (
      !base ||
      (statistic.best_value === "min" ? candidate.value < base.value : candidate.value > base.value)
    )
      base = candidate;
  }
  if (!base) {
    for (const { entry } of additions) {
      entry.status = "error";
      entry.error = "Missing base value";
    }
    return { ...roll, contributions, value: undefined };
  }
  base.entry.status = "applied";
  let value = base.value;
  for (const { amount, entry, maximum } of additions) {
    // A lower cap must not undo an earlier increase beyond that cap.
    const delta = maximum === undefined ? amount : Math.min(amount, Math.max(0, maximum - value));
    if (!Number.isFinite(value + delta)) {
      entry.error = "Non-finite result";
      entry.status = "error";
      continue;
    }
    entry.applied_amount = delta;
    entry.status = "applied";
    value += delta;
  }
  return { ...roll, contributions, value };
}
