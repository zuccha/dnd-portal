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
