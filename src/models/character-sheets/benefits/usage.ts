import { evaluateConditions } from "../contributions/conditions";
import { compileFormula, compileRechargeAmount } from "../formula";
import { allowedStatisticReferences } from "../statistics/definitions";
import { resolveBenefitDescription } from "./description";
import type { Counter, Recharge, RechargeEvent } from "../benefit";
import type { CharacterSheet } from "../character-sheet";
import type { FormulaValue } from "../formula";
import type { applyBenefits } from "./resolve";

//------------------------------------------------------------------------------
// Compute Usable Benefits
//------------------------------------------------------------------------------

export function computeActivatableBenefits(
  entries: ReturnType<typeof applyBenefits>,
  values: Record<string, FormulaValue>,
  spent: CharacterSheet["spent_uses"],
) {
  const counts = new Map<string, number>();
  for (const entry of entries)
    for (const { id } of entry.counters) counts.set(id, (counts.get(id) ?? 0) + 1);

  return evaluateConditions(entries, values).map((entry) => ({
    activation: entry.activation.type,
    choices: entry.choices,
    circumstance: entry.circumstance,
    counters: entry.counters.map((counter) =>
      computeCounter(counter, values, spent[counter.id] ?? 0, counts.get(counter.id)! > 1),
    ),
    description: resolveBenefitDescription(entry, values),
    id: entry.id,
    name: entry.name,
    origin: entry.origin,
    status: entry.status,
    visible:
      entry.status === "applied" ||
      (entry.status === "condition_not_met" && visibleIfEquipped(entry, values)),
  }));
}

//------------------------------------------------------------------------------
// Visibility When Equipped and Attuned
//------------------------------------------------------------------------------

function visibleIfEquipped(
  entry: ReturnType<typeof applyBenefits>[number],
  values: Record<string, FormulaValue>,
) {
  const condition = entry.conditionIfEquipped?.();
  if (!condition || condition === entry.condition) return false;
  return evaluateConditions([{ condition }], values)[0]?.status === "applied";
}

//------------------------------------------------------------------------------
// Compute Counter
//------------------------------------------------------------------------------

export function computeCounter(
  counter: Counter,
  values: Record<string, FormulaValue>,
  saved: number | boolean[],
  shared: boolean,
) {
  const maximum = counter.maximum ? evaluateMaximum(counter.maximum, values) : undefined;
  const checked =
    maximum && maximum <= 5
      ? Array.from({ length: maximum }, (_, i) =>
          typeof saved === "number" ? i < saved : (saved[i] ?? false),
        )
      : undefined;
  return {
    checked,
    id: counter.id,
    invalidLimit: !!counter.maximum && maximum === undefined,
    maximum,
    name: counter.name,
    recharge: counter.recharge.map((rule) => ({
      dice: rule.dice,
      event: rule.event,
      interval: rule.interval,
      recover: (spent: number, rollDie?: (sides: number) => number) =>
        recoveryAmount(rule, maximum, spent, values, rollDie),
      unit: rule.unit,
    })),
    shared,
    spent: typeof saved === "number" ? saved : saved.filter(Boolean).length,
  };
}

//------------------------------------------------------------------------------
// Evaluate Use Limit
//------------------------------------------------------------------------------

function evaluateMaximum(source: string, values: Record<string, FormulaValue>) {
  try {
    const result = compileFormula(source, allowedStatisticReferences).evaluate(values);
    return typeof result === "number" && Number.isSafeInteger(result) && result >= 0
      ? result
      : undefined;
  } catch {
    return undefined;
  }
}

//------------------------------------------------------------------------------
// Recovery Amount
//------------------------------------------------------------------------------

function recoveryAmount(
  rule: Recharge,
  maximum: number | undefined,
  spent: number,
  values: Record<string, FormulaValue>,
  rollDie?: (sides: number) => number,
) {
  const references = { ...allowedStatisticReferences, "@remaining": "number" as const };
  const context =
    maximum === undefined ? values : { ...values, "@remaining": Math.max(0, maximum - spent) };
  try {
    if (
      rule.condition?.trim() &&
      compileFormula(rule.condition, references).evaluate(context) !== true
    )
      return 0;
    if (!rule.amount?.trim()) return spent;
    const amount = compileRechargeAmount(rule.amount, references, rollDie).evaluate(context);
    return typeof amount === "number" && Number.isSafeInteger(amount) && amount > 0
      ? Math.min(amount, spent)
      : 0;
  } catch {
    return 0;
  }
}

//------------------------------------------------------------------------------
// Recharge Event Matching
//------------------------------------------------------------------------------

type InstantRechargeEvent = Exclude<RechargeEvent, "interval" | "random_interval">;

//------------------------------------------------------------------------------
// Match Recharge Event
//------------------------------------------------------------------------------

function matchesEvent(trigger: RechargeEvent, event: InstantRechargeEvent) {
  return (
    trigger === event ||
    (event === "long_rest" && trigger === "short_rest") ||
    (event === "own_turn_start" && trigger === "turn_start")
  );
}

//------------------------------------------------------------------------------
// Recharge Benefits
//------------------------------------------------------------------------------

export function rechargeBenefits(
  spent: CharacterSheet["spent_uses"],
  entries: ReturnType<typeof computeActivatableBenefits>,
  event: InstantRechargeEvent,
  rollDie?: (sides: number) => number,
) {
  const next = { ...spent };
  const active = new Map(
    entries
      .filter((entry) => entry.status === "applied")
      .flatMap((entry) => entry.counters.map((counter) => [counter.id, counter] as const)),
  );
  for (const { id, recharge, invalidLimit } of active.values()) {
    const saved = spent[id];
    if (saved === undefined || invalidLimit) continue;
    const used = typeof saved === "number" ? saved : saved.filter(Boolean).length;
    if (!used) continue;
    // Overlapping events grant the best applicable recovery, not their sum.
    let amount = 0;
    for (const rule of recharge) {
      if (matchesEvent(rule.event, event)) amount = Math.max(amount, rule.recover(used, rollDie));
    }
    if (!amount) continue;
    if (amount >= used) delete next[id];
    else if (typeof saved === "number") next[id] = used - amount;
    else {
      const checked = [...saved];
      for (let i = checked.length - 1; i >= 0 && amount > 0; i--) {
        if (checked[i]) {
          checked[i] = false;
          amount--;
        }
      }
      next[id] = checked;
    }
  }
  return next;
}
