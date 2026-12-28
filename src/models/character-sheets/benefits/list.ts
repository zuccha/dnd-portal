import { explicitOptions, resolveSelection } from "../choices/sources";
import type { Benefit } from "../benefit";
import type { ResolvedChoice } from "../choices/resolve";
import type { Choice } from "../choices/schema";

//------------------------------------------------------------------------------
// Option Requirement
//------------------------------------------------------------------------------

export function matchesOption(benefit: Pick<Benefit, "group">, answers: ResolvedChoice[]) {
  const requirement = benefit.group;
  return (
    !requirement ||
    answers.some(
      (a) =>
        a.status === "complete" &&
        a.choice.id === requirement.choice_id &&
        a.selected.some((id) => resolveSelection(a.choice, id)?.id === requirement.option_id),
    )
  );
}

//------------------------------------------------------------------------------
// Group Benefits at First Occurrence
//------------------------------------------------------------------------------

export function groupBenefits(benefits: Benefit[], choices: Choice[]) {
  const seen = new Set<string>();
  return benefits.flatMap<Benefit | Choice>((b) => {
    if (!b.group) return [b];
    const parent = choices.find((c) => c.id === b.group?.choice_id);
    if (!parent || !explicitOptions(parent).length || seen.has(parent.id)) return [];
    seen.add(parent.id);
    return [parent];
  });
}
