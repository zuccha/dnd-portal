import { evaluateConditions } from "../contributions/conditions";
import { compileFormula, compileRechargeAmount } from "../formula";
import { allowedStatisticReferences } from "../statistics/definitions";
import { resolveBenefitDescription } from "./resolve";
import type { Recharge, RechargeEvent } from "../benefit";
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
  return evaluateConditions(entries, values).map(
    ({
      activation,
      circumstance,
      choices,
      description,
      description_variants,
      id,
      name,
      origin,
      status,
      uses,
    }) => {
      const maximum = uses?.maximum ? evaluateMaximum(uses.maximum, values) : undefined;
      const saved = spent[id] ?? 0;
      const checked =
        maximum && maximum <= 5
          ? Array.from({ length: maximum }, (_, i) =>
              typeof saved === "number" ? i < saved : (saved[i] ?? false),
            )
          : undefined;
      return {
        activation: activation.type,
        circumstance,
        checked,
        choices,
        description: resolveBenefitDescription({ description, description_variants }, values),
        id,
        invalidLimit: !!uses?.maximum && maximum === undefined,
        maximum,
        name,
        origin,
        recharge:
          uses?.recharge.map((rule) => ({
            dice: rule.dice,
            event: rule.event,
            interval: rule.interval,
            recover: (spent: number, rollDie?: (sides: number) => number) =>
              recoveryAmount(rule, maximum, spent, values, rollDie),
            unit: rule.unit,
          })) ?? [],
        spent: typeof saved === "number" ? saved : saved.filter(Boolean).length,
        status,
      };
    },
  );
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
  for (const { id, recharge, status, invalidLimit } of entries) {
    const saved = spent[id];
    if (saved === undefined || status !== "applied" || invalidLimit) continue;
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
