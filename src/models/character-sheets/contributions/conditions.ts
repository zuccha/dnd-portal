import { compileFormula } from "../formula";
import { allowedStatisticReferences } from "../statistics/definitions";
import type { FormulaValue } from "../formula";
//------------------------------------------------------------------------------
// Evaluate Conditional Contributions
//------------------------------------------------------------------------------

export function evaluateConditions<T extends { condition?: string }>(
  entries: T[],
  values: Record<string, FormulaValue>,
) {
  return entries.map((entry) => {
    try {
      if (entry.condition) {
        const active = compileFormula(entry.condition, allowedStatisticReferences).evaluate(values);
        if (typeof active !== "boolean") throw new Error("Expected a boolean condition");
        if (!active) return { ...entry, status: "condition_not_met" as const };
      }
      return { ...entry, status: "applied" as const };
    } catch (error) {
      return { ...entry, error: String(error), status: "error" as const };
    }
  });
}

//------------------------------------------------------------------------------
// Conditional Target Registration
//------------------------------------------------------------------------------

export type RegisterTarget = (
  key: string,
  conditions: string[],
  resolve: () => void,
  dependencies?: string[],
) => void;

//------------------------------------------------------------------------------
// Conditional Contribution Groups
//------------------------------------------------------------------------------

export function conditionalGroups<T extends { condition?: string; target: string }>(
  entries: T[],
  values: Record<string, FormulaValue>,
  register: RegisterTarget,
) {
  const contributions: ReturnType<typeof evaluateConditions<T>> = [];
  const positions = new Map<string, number[]>();
  entries.forEach(({ target }, i) => {
    if (!positions.has(target)) positions.set(target, []);
    positions.get(target)!.push(i);
  });

  function group(
    target: T["target"],
    apply: (evaluated: typeof contributions) => void,
    dependencies?: string[],
  ) {
    const indices = positions.get(target) ?? [];
    const items = indices.map((i) => entries[i]!);
    const conditions = items.flatMap((entry) => (entry.condition ? [entry.condition] : []));
    register(
      target,
      conditions,
      () => {
        const evaluated = evaluateConditions(items, values);
        // Resolution order varies; the editor must retain source order.
        evaluated.forEach((entry, i) => {
          contributions[indices[i]!] = entry;
        });
        apply(evaluated);
      },
      dependencies,
    );
  }

  return { contributions, group };
}
