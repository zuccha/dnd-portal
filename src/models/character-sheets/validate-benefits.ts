import { benefitSchema, type Benefit } from "./benefit";
import { choiceVariables, choiceReferences, resourceTargets } from "./choices/references";
import { diceFormulaSchema } from "./contribution";
import { compileFormula } from "./formula";
import { allowedStatisticReferences } from "./statistics/definitions";
import type { BenefitContribution } from "./benefit";
import type { Choice } from "./choices/schema";

//------------------------------------------------------------------------------
// Validate Formula
//------------------------------------------------------------------------------

export function isValidFormula(
  source: string | undefined,
  type: "boolean" | "number",
  choices: Choice[] = [],
) {
  if (source === undefined) return true;
  try {
    return (
      compileFormula(source, { ...allowedStatisticReferences, ...choiceVariables(choices) })
        .type === type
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

export function validateBenefits(benefits: Benefit[], choices: Choice[] = []) {
  for (const benefit of benefits) {
    if (
      !benefitSchema.safeParse(benefit).success ||
      !Object.values(benefit.name).some((name) => name?.trim()) ||
      !isValidFormula(benefit.uses?.maximum, "number", choices) ||
      !isValidFormula(benefit.condition, "boolean", choices)
    )
      return "invalid_benefit";
    for (const entry of benefit.contributions) {
      const [group, key] = entry.target.split(".");
      if (
        key?.startsWith("#") &&
        !choiceReferences(choices, "enum", group === "skills" ? "skill" : "ability").includes(key)
      )
        return "invalid_benefit";
      if ("value" in entry && entry.value.startsWith("#")) {
        const kind = resourceTargets[entry.target as keyof typeof resourceTargets];
        if (!kind || !choiceReferences(choices, "resource", kind).includes(entry.value))
          return "invalid_benefit";
      }
      if (!isValidFormula(entry.condition, "boolean", choices)) return "invalid_benefit";
      if (entry.operation === "add" && !isValidFormula(entry.maximum, "number", choices))
        return "invalid_benefit";
      if (!hasValidFormula(entry, choices)) return "invalid_benefit";
    }
  }
  return undefined;
}
