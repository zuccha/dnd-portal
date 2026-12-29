import { creatureSizes, type CreatureSize } from "../../types/creature-size";
import { evaluateConditions } from "./conditions";
import type { CreatureAlignment } from "../../types/creature-alignment";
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
  const base: (typeof entries)[number] = {
    operation: "set",
    origin: { kind: "default" },
    target: "carrying_capacity.size",
    value: "@size",
  };
  const evaluated = evaluateConditions([base, ...entries], values);
  const lastSet = new Map<TraitContribution["target"], number>();
  evaluated.forEach((entry, index) => {
    if (entry.status === "applied" && entry.operation === "set") lastSet.set(entry.target, index);
  });
  const trait_contributions = evaluated.map((entry, index) =>
    entry.status === "applied" && index < (lastSet.get(entry.target) ?? -1)
      ? { ...entry, status: "superseded" as const }
      : entry,
  );
  let alignment: CreatureAlignment | null = null;
  for (const entry of trait_contributions) {
    if (entry.status === "applied" && entry.target === "alignment") alignment = entry.value;
  }

  function resolveSize(
    target: "size" | "carrying_capacity.size",
    reference: CreatureSize | null,
  ): CreatureSize | null {
    let size: CreatureSize | null = null;
    for (const entry of trait_contributions) {
      if (entry.status !== "applied" || entry.target !== target) continue;
      if (entry.operation === "set") size = entry.value === "@size" ? reference : entry.value;
      else if (size !== null) {
        const offset = Number(entry.value) * (entry.operation === "increase" ? 1 : -1);
        const index: number = creatureSizes.indexOf(size) + offset;
        size = creatureSizes[Math.max(0, Math.min(index, creatureSizes.length - 1))]!;
      }
    }
    return size;
  }
  const size = resolveSize("size", null);
  return {
    alignment,
    carrying_capacity: { size: resolveSize("carrying_capacity.size", size) },
    size,
    trait_contributions,
  };
}
