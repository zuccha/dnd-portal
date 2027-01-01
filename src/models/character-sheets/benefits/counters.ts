import { bindFormula, type ChoiceScope } from "../choices/resolve";
import { initialUses } from "./initial-uses";
import type { Counter } from "../benefit";
import type { CharacterSheet } from "../character-sheet";
import type { FormulaReferences } from "../formula";

//------------------------------------------------------------------------------
// Counter Condition References
//------------------------------------------------------------------------------

export function counterReferences(
  counters: Counter[],
  references?: FormulaReferences,
): FormulaReferences {
  return {
    ...references,
    ...Object.fromEntries(
      counters.filter((c) => c.maximum).map((c) => [`remaining("${c.key}")`, "number" as const]),
    ),
  };
}

//------------------------------------------------------------------------------
// Bind Counters to a Resource Instance
//------------------------------------------------------------------------------

export function bindCounters(
  scope: ChoiceScope,
  counters: Counter[] = [],
  spent: CharacterSheet["spent_uses"] = {},
  path?: string,
  initialUsesById?: Record<string, number>,
) {
  const bound = new Map<string, Counter>();
  for (const counter of counters) {
    const id = path ? `${path}/${counter.id}` : counter.id;
    const saved = spent[id] ?? 0;
    const used = typeof saved === "number" ? saved : saved.filter(Boolean).length;
    const initial = initialUsesById?.[counter.id];
    const maximum =
      counter.maximum === "manual"
        ? String(initial ?? 0)
        : initial !== undefined && initialUses(counter.maximum)
          ? String(initial)
          : bindFormula(counter.maximum, scope);
    if (maximum)
      scope.formulas.set(`remaining("${counter.key}")`, `max(0, (${maximum}) - ${used})`);
    bound.set(counter.id, {
      ...counter,
      id,
      maximum,
      recharge: counter.recharge.map(({ amount, condition, ...rule }) => ({
        ...rule,
        amount: bindFormula(amount, scope),
        condition: bindFormula(condition, scope),
      })),
    });
  }
  scope.counters = bound;
  return scope;
}
