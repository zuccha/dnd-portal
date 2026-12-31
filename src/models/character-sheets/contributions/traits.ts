import { creatureSizes, type CreatureSize } from "../../types/creature-size";
import type { CreatureAlignment } from "../../types/creature-alignment";
import type { TraitContribution } from "../character-sheet";
import type { ContributionOrigin } from "../contribution";
import type { evaluateConditions } from "./conditions";

//------------------------------------------------------------------------------
// Sourced Trait
//------------------------------------------------------------------------------

type SourcedTrait = TraitContribution & { origin: ContributionOrigin };

//------------------------------------------------------------------------------
// Default Carrying Size
//------------------------------------------------------------------------------

export const defaultCarryingSize: SourcedTrait = {
  operation: "set",
  origin: { kind: "default" },
  target: "carrying_capacity.size",
  value: "@size",
};

//------------------------------------------------------------------------------
// Resolve Trait Contributions
//------------------------------------------------------------------------------

export function resolveTraits(evaluated: ReturnType<typeof evaluateConditions<SourcedTrait>>) {
  const lastSet = new Map<TraitContribution["target"], number>();
  evaluated.forEach((entry, index) => {
    if (entry.status === "applied" && entry.operation === "set") lastSet.set(entry.target, index);
  });
  const trait_contributions = evaluated.map((entry, index) =>
    entry.status === "applied" && index < (lastSet.get(entry.target) ?? -1)
      ? { ...entry, status: "superseded" as const }
      : entry,
  );
  return trait_contributions;
}

//------------------------------------------------------------------------------
// Compute Alignment
//------------------------------------------------------------------------------

export function computeAlignment(trait_contributions: ReturnType<typeof resolveTraits>) {
  let alignment: CreatureAlignment | null = null;
  for (const entry of trait_contributions) {
    if (entry.status === "applied" && entry.target === "alignment") alignment = entry.value;
  }

  return alignment;
}

//------------------------------------------------------------------------------
// Compute Size
//------------------------------------------------------------------------------

export function resolveSize(
  trait_contributions: ReturnType<typeof resolveTraits>,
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
