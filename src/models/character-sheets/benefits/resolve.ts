import type { Benefit } from "../benefit";
import type { ContributionOrigin } from "../contribution";
import type { ApplyContribution } from "../sources/collect";

//------------------------------------------------------------------------------
// Apply Benefits
//------------------------------------------------------------------------------

export function applyBenefits(
  benefits: Benefit[],
  source: Extract<ContributionOrigin, { id: string }>,
  apply: ApplyContribution,
) {
  const activatableBenefits = [];
  for (const benefit of benefits) {
    const origin = { ...source, benefit_id: benefit.id };
    if (benefit.activation)
      activatableBenefits.push({ ...benefit, activation: benefit.activation, origin });
    for (const entry of benefit.contributions) {
      const condition =
        benefit.condition && entry.condition
          ? `(${benefit.condition}) && (${entry.condition})`
          : (benefit.condition ?? entry.condition);
      apply({ ...entry, condition }, origin);
    }
  }
  return activatableBenefits;
}
