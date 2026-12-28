import { evaluateConditions } from "../contributions/conditions";
import { compileFormula } from "../formula";
import { allowedStatisticReferences } from "../statistics/definitions";
import { resolveBenefitDescription } from "./resolve";
import type { Benefit } from "../benefit";
import type { CharacterSheet } from "../character-sheet";
import type { applyBenefits } from "./resolve";

//------------------------------------------------------------------------------
// Compute Usable Benefits
//------------------------------------------------------------------------------

export function computeActivatableBenefits(
  entries: ReturnType<typeof applyBenefits>,
  values: Record<string, number>,
  spent: CharacterSheet["spent_uses"],
) {
  return evaluateConditions(entries, values).map(
    ({
      activation,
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
        checked,
        choices,
        description: resolveBenefitDescription({ description, description_variants }, values),
        id,
        invalidLimit: !!uses?.maximum && maximum === undefined,
        maximum,
        name,
        origin,
        recharge: uses?.recharge,
        spent: typeof saved === "number" ? saved : saved.filter(Boolean).length,
        status,
      };
    },
  );
}

//------------------------------------------------------------------------------
// Evaluate Use Limit
//------------------------------------------------------------------------------

function evaluateMaximum(source: string, values: Record<string, number>) {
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
// Recharge Event
//------------------------------------------------------------------------------

export type RechargeEvent = Exclude<NonNullable<Benefit["uses"]>["recharge"], "none">;

//------------------------------------------------------------------------------
// Recharge Benefits
//------------------------------------------------------------------------------

export function rechargeBenefits(
  spent: CharacterSheet["spent_uses"],
  entries: ReturnType<typeof computeActivatableBenefits>,
  event: RechargeEvent,
) {
  const next = { ...spent };
  for (const { id, recharge } of entries) {
    if (recharge === event || (event === "long_rest" && recharge === "short_rest")) delete next[id];
  }
  return next;
}
