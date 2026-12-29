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
  const evaluated = evaluateConditions(entries, values);
  const result: {
    [K in TraitContribution["target"]]: Extract<TraitContribution, { target: K }>["value"] | null;
  } = { alignment: null, size: null };
  const active = new Map<TraitContribution["target"], (typeof evaluated)[number]>();
  for (const entry of evaluated) {
    if (entry.status !== "applied") continue;
    active.set(entry.target, entry);
    if (entry.target === "alignment") result.alignment = entry.value;
    else result.size = entry.value;
  }
  const trait_contributions = evaluated.map((entry) =>
    entry.status === "applied" && active.get(entry.target) !== entry
      ? { ...entry, status: "superseded" as const }
      : entry,
  );
  return { ...result, trait_contributions };
}
