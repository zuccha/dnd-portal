import type { BenefitEntry, Benefit } from "../benefit";
import type { ResolvedChoice } from "../choices/resolve";

//------------------------------------------------------------------------------
// List Choices
//------------------------------------------------------------------------------

export function listChoices(entries: BenefitEntry[]) {
  return entries.flatMap((entry) => (entry.type === "choice" ? [entry.value] : []));
}

//------------------------------------------------------------------------------
// Option Benefits
//------------------------------------------------------------------------------

export function optionEntries(entries: BenefitEntry[], choiceId: string, optionId: string) {
  return entries.filter(
    (entry) =>
      entry.value.requires_option?.choice_id === choiceId &&
      entry.value.requires_option.option_id === optionId,
  );
}

//------------------------------------------------------------------------------
// Granted Benefits
//------------------------------------------------------------------------------

export function grantedBenefits(entries: BenefitEntry[], answers: ResolvedChoice[]) {
  const benefits: Benefit[] = [];
  for (const entry of entries) {
    if (entry.type === "benefit") benefits.push(entry.value);
    else if (
      entry.contributions.length &&
      answers.some((a) => a.choice.id === entry.value.id && a.status === "complete")
    ) {
      const { id, name, description } = entry.value;
      benefits.push({ contributions: entry.contributions, description, id, name });
    }
  }
  return benefits;
}

//------------------------------------------------------------------------------
// Option Requirement
//------------------------------------------------------------------------------

export function matchesOption(
  benefit: Pick<Benefit, "requires_option">,
  answers: ResolvedChoice[],
) {
  const requirement = benefit.requires_option;
  return (
    !requirement ||
    answers.some(
      (a) =>
        a.status === "complete" &&
        a.choice.id === requirement.choice_id &&
        a.selected.includes(requirement.option_id),
    )
  );
}

//------------------------------------------------------------------------------
// Display Order
//------------------------------------------------------------------------------

export function orderedEntries(entries: BenefitEntry[]) {
  return entries.flatMap((entry) => {
    if (entry.value.requires_option) return [];
    if (entry.type === "benefit" || entry.value.type !== "explicit") return [entry];
    return [
      entry,
      ...entry.value.options.flatMap((o) => optionEntries(entries, entry.value.id, o.id)),
    ];
  });
}
