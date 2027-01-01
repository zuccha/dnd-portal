import { bindFormula, type ChoiceScope } from "../choices/resolve";
import { evaluateConditions } from "../contributions/conditions";
import type { Benefit } from "../benefit";
import type { FormulaValue } from "../formula";

//------------------------------------------------------------------------------
// Bind Description Variants
//------------------------------------------------------------------------------

export function bindVariants(benefit: Pick<Benefit, "description_variants">, scope: ChoiceScope) {
  return benefit.description_variants
    ?.filter((variant) =>
      Object.values(variant.description).every((text) => {
        const references = (text ?? "").matchAll(/\[\[#(\w+)/g);
        return Array.from(references).every(([, key]) =>
          scope.answers.some((answer) => answer.choice.key === key && answer.status === "complete"),
        );
      }),
    )
    .map((variant) => ({ ...variant, condition: bindFormula(variant.condition, scope)! }));
}

//------------------------------------------------------------------------------
// Resolve Benefit Description
//------------------------------------------------------------------------------

export function resolveBenefitDescription(
  entry: Pick<Benefit, "description" | "description_variants">,
  values: Record<string, FormulaValue>,
  scope?: ChoiceScope,
) {
  const variants = scope ? bindVariants(entry, scope) : entry.description_variants;
  return (
    evaluateConditions(variants ?? [], values).find((v) => v.status === "applied")?.description ??
    entry.description
  );
}
