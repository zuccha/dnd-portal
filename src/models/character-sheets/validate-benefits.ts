import {
  counterSchema,
  type Counter,
  benefitSchema,
  type BenefitData,
  type Benefit,
} from "./benefit";
import { counterReferences } from "./benefits/counters";
import { initialUses } from "./benefits/initial-uses";
import { validChoice } from "./choices/references";
import { choiceVariables, choiceReferences, resourceTargets } from "./choices/references";
import { explicitOptions } from "./choices/sources";
import { diceFormulaSchema } from "./contribution";
import { compileFormula, compileRechargeAmount, type FormulaReferences } from "./formula";
import { allowedStatisticReferences } from "./statistics/definitions";
import type { BenefitContribution } from "./benefit";
import type { Choice } from "./choices/schema";

//------------------------------------------------------------------------------
// Equipment Benefit Conditions
//------------------------------------------------------------------------------

export const equipmentSelfReferences = {
  "$self.attuned": "boolean",
  "$self.equipped": "boolean",
} as const;

//------------------------------------------------------------------------------
// Validate Formula
//------------------------------------------------------------------------------

export function isValidFormula(
  source: string | undefined,
  type: "boolean" | "number",
  choices: Choice[] = [],
  extra: FormulaReferences = {},
) {
  if (source === undefined) return true;
  try {
    return (
      compileFormula(source, {
        ...allowedStatisticReferences,
        ...choiceVariables(choices),
        ...extra,
      }).type === type
    );
  } catch {
    return false;
  }
}

//------------------------------------------------------------------------------
// Validate Maximum Uses
//------------------------------------------------------------------------------

export function validMaximumUses(
  source: string | undefined,
  choices: Choice[],
  references?: FormulaReferences,
) {
  return (
    isValidFormula(source, "number", choices) ||
    (!!references?.["$self.equipped"] && (source === "manual" || !!initialUses(source)))
  );
}

//------------------------------------------------------------------------------
// Validate Recharge Formula
//------------------------------------------------------------------------------

export function validRechargeFormula(
  source: string | undefined,
  type: "number" | "boolean",
  choices: Choice[],
) {
  if (!source?.trim()) return true;
  const references = { "@remaining": "number" } as const;
  if (type === "boolean") return isValidFormula(source, type, choices, references);
  try {
    return (
      compileRechargeAmount(source, {
        ...allowedStatisticReferences,
        ...choiceVariables(choices),
        ...references,
      }).type === "number"
    );
  } catch {
    return false;
  }
}

//------------------------------------------------------------------------------
// Validate Contribution Formula
//------------------------------------------------------------------------------

export function hasValidFormula(entry: BenefitContribution, choices: Choice[] = []) {
  if (!("formula" in entry)) return true;
  if (entry.operation === "add_dice" || entry.operation === "subtract_dice")
    return diceFormulaSchema.safeParse(entry.formula).success;
  return isValidFormula(entry.formula, "number", choices);
}

//------------------------------------------------------------------------------
// Validate Benefits
//------------------------------------------------------------------------------

export function validateBenefits(
  benefits: Benefit[],
  choices: Choice[] = [],
  references?: FormulaReferences,
  counters: Counter[] = [],
) {
  const ids = new Set(counters.map((c) => c.id));
  if (ids.size !== counters.length || new Set(counters.map((c) => c.key)).size !== counters.length)
    return "invalid_benefit";
  for (const counter of counters) {
    if (
      !counterSchema.safeParse(counter).success ||
      !validMaximumUses(counter.maximum, choices, references) ||
      counter.recharge.some(
        ({ amount, condition }) =>
          !validRechargeFormula(amount, "number", choices) ||
          !validRechargeFormula(condition, "boolean", choices),
      )
    )
      return "invalid_benefit";
  }
  const allowed = counterReferences(counters, references);
  for (const benefit of benefits) {
    const requirement = benefit.group;
    if (
      requirement &&
      !choices.some(
        (c) =>
          c.id === requirement.choice_id &&
          explicitOptions(c).some((o) => o.id === requirement.option_id),
      )
    )
      return "invalid_benefit";
    if (
      benefit.description_variants?.some(
        (v) =>
          !isValidFormula(v.condition, "boolean", choices) ||
          !Object.values(v.description).some((t) => t?.trim()),
      ) ||
      !benefitSchema.safeParse(benefit).success ||
      benefit.counter_ids?.some((id) => !ids.has(id)) ||
      new Set(benefit.counter_ids).size !== (benefit.counter_ids?.length ?? 0) ||
      !isValidFormula(benefit.condition, "boolean", choices, allowed)
    )
      return "invalid_benefit";
    for (const entry of benefit.contributions) {
      const [group, key] = entry.target.split(".");
      if (
        key?.startsWith("#") &&
        !choiceReferences(choices, "enum", group === "skills" ? "skill" : "ability").includes(key)
      )
        return "invalid_benefit";
      if (entry.target === "spells") {
        const { ability, spell_id } = entry.value;
        if (
          ability?.startsWith("#") &&
          !choiceReferences(
            choices.filter((c) => c.count === 1),
            "enum",
            "ability",
          ).includes(ability)
        )
          return "invalid_benefit";
        if (
          spell_id.startsWith("#") &&
          !choiceReferences(choices, "resource", "spell").includes(spell_id)
        )
          return "invalid_benefit";
      } else if (
        "value" in entry &&
        typeof entry.value === "string" &&
        entry.value.startsWith("#")
      ) {
        const kind = resourceTargets[entry.target as keyof typeof resourceTargets];
        if (!kind || !choiceReferences(choices, "resource", kind).includes(entry.value))
          return "invalid_benefit";
      }
      if (!isValidFormula(entry.condition, "boolean", choices, allowed)) return "invalid_benefit";
      if (entry.operation === "add" && !isValidFormula(entry.maximum, "number", choices))
        return "invalid_benefit";
      if (!hasValidFormula(entry, choices)) return "invalid_benefit";
    }
  }
  return undefined;
}

//------------------------------------------------------------------------------
// Validate Benefit List
//------------------------------------------------------------------------------

export function validateBenefitList(
  { benefits, choices, counters }: BenefitData,
  references?: FormulaReferences,
) {
  if (
    [choices, benefits].some((list) => new Set(list.map((e) => e.id)).size !== list.length) ||
    !choices.every((c, i) => validChoice(c, choices.slice(0, i)))
  )
    return "invalid_choice";
  return validateBenefits(benefits, choices, references, counters);
}
