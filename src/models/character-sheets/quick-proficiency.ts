import { createDeterministicUuid } from "~/utils/uuid";
import type { CharacterStatistic, CustomContribution } from "./character-sheet";

//------------------------------------------------------------------------------
// Proficiency Target
//------------------------------------------------------------------------------

export type ProficiencyTarget = Extract<
  CharacterStatistic,
  `skills.${string}.proficiency` | `abilities.${string}.save_proficiency`
>;

//------------------------------------------------------------------------------
// Proficiency Levels
//------------------------------------------------------------------------------

export const proficiencyLevels = { none: 0, half: 0.5, proficient: 1, expertise: 2 } as const;

//------------------------------------------------------------------------------
// Proficiency Level
//------------------------------------------------------------------------------

export type ProficiencyLevel = (typeof proficiencyLevels)[keyof typeof proficiencyLevels];

//------------------------------------------------------------------------------
// Quick Proficiency ID
//------------------------------------------------------------------------------

export function quickProficiencyId(target: ProficiencyTarget) {
  return createDeterministicUuid(["quick-proficiency", target]);
}

//------------------------------------------------------------------------------
// Identify Quick Proficiency
//------------------------------------------------------------------------------

export function isQuickProficiency(entry: CustomContribution) {
  return (
    (entry.target.endsWith(".proficiency") || entry.target.endsWith(".save_proficiency")) &&
    entry.id === quickProficiencyId(entry.target as ProficiencyTarget)
  );
}

//------------------------------------------------------------------------------
// Set Quick Proficiency
//------------------------------------------------------------------------------

export function setQuickProficiency(
  custom: CustomContribution[],
  target: ProficiencyTarget,
  level: ProficiencyLevel | null,
): CustomContribution[] {
  const id = quickProficiencyId(target);
  const retained = custom.filter((entry) => entry.id !== id);
  if (level === null) return retained;
  // The last override wins, including after a manually added override.
  return [
    ...retained,
    { description: "", formula: String(level), id, operation: "set_final", target },
  ];
}
