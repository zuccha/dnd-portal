import { benefitSchema, type Benefit } from "./benefit";
import { diceFormulaSchema } from "./contribution";
import { compileFormula } from "./formula";
import { allowedStatisticReferences } from "./statistics/definitions";
import type { ContributionWithTarget } from "./character-sheet";

//------------------------------------------------------------------------------
// Validate Formula
//------------------------------------------------------------------------------

export function isValidFormula(source: string | undefined, type: "boolean" | "number") {
  if (source === undefined) return true;
  try {
    return compileFormula(source, allowedStatisticReferences).type === type;
  } catch {
    return false;
  }
}

//------------------------------------------------------------------------------
// Validate Contribution Formula
//------------------------------------------------------------------------------

export function hasValidFormula(entry: ContributionWithTarget) {
  if (!("formula" in entry)) return true;
  if (entry.operation === "add_dice" || entry.operation === "subtract_dice")
    return diceFormulaSchema.safeParse(entry.formula).success;
  return isValidFormula(entry.formula, "number");
}

//------------------------------------------------------------------------------
// Validate Benefits
//------------------------------------------------------------------------------

export function validateBenefits(benefits: Benefit[]) {
  for (const benefit of benefits) {
    if (
      !benefitSchema.safeParse(benefit).success ||
      !Object.values(benefit.name).some((name) => name?.trim()) ||
      !isValidFormula(benefit.uses?.maximum, "number") ||
      !isValidFormula(benefit.condition, "boolean")
    )
      return "invalid_benefit";
    for (const entry of benefit.contributions) {
      if (!isValidFormula(entry.condition, "boolean")) return "invalid_benefit";
      if (entry.operation === "add" && !isValidFormula(entry.maximum, "number"))
        return "invalid_benefit";
      if (!hasValidFormula(entry)) return "invalid_benefit";
    }
  }
  return undefined;
}
