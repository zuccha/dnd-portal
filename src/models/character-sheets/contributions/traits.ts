import { evaluateConditions } from "./conditions";
import type { TraitContribution } from "../character-sheet";
import type { ContributionOrigin } from "../contribution";
import type { FormulaValue } from "../formula";
//------------------------------------------------------------------------------
// Compute Traits
//------------------------------------------------------------------------------

export function computeTraits(
  entries: (TraitContribution & { origin: ContributionOrigin })[],
  values: Record<string, FormulaValue>,
) {
  const trait_contributions = evaluateConditions(entries, values);
  const result: {
    [K in TraitContribution["target"]]: Extract<TraitContribution, { target: K }>["value"] | null;
  } = { alignment: null, size: null };
  for (const entry of trait_contributions) {
    if (entry.status !== "applied") continue;
    if (entry.target === "alignment") result.alignment = entry.value;
    else result.size = entry.value;
  }
  return { ...result, trait_contributions };
}
