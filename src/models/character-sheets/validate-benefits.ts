import { benefitSchema, type Benefit } from "./benefit";
import { allowedStatisticReferences } from "./computed-character-sheet";
import { compileFormula } from "./formula";

//------------------------------------------------------------------------------
// Validate Benefits
//------------------------------------------------------------------------------

export function validateBenefits(benefits: Benefit[]) {
  function valid(source: string | undefined, type: "boolean" | "number") {
    if (source === undefined) return true;
    try {
      return compileFormula(source, allowedStatisticReferences).type === type;
    } catch {
      return false;
    }
  }

  for (const benefit of benefits) {
    if (
      !benefitSchema.safeParse(benefit).success ||
      !Object.values(benefit.name).some((name) => name?.trim()) ||
      !valid(benefit.condition, "boolean")
    )
      return "invalid_benefit";
    for (const entry of benefit.contributions) {
      if (!valid(entry.condition, "boolean")) return "invalid_benefit";
      if (entry.operation === "add" && !valid(entry.maximum, "number")) return "invalid_benefit";
      if (
        "formula" in entry &&
        entry.operation !== "add_dice" &&
        entry.operation !== "subtract_dice" &&
        !valid(entry.formula, "number")
      )
        return "invalid_benefit";
    }
  }
  return undefined;
}
