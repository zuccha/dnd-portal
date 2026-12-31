import { validChoiceCondition } from "./references";
import { choiceConditionMet, resolveChoices } from "./resolve";
import { replacementRuleSchema, type Answers, type Choice, type ReplacementRule } from "./schema";
import type { Illumination } from "../illumination";
import type { collectArmor } from "../sources/armor";
import type { SheetCatalogue } from "./resources";

//------------------------------------------------------------------------------
// Validate Replacement Rules
//------------------------------------------------------------------------------

export function validateReplacementRules(rules: ReplacementRule[], choices: Choice[]) {
  for (const rule of rules) {
    if (
      !replacementRuleSchema.safeParse(rule).success ||
      !validChoiceCondition(rule.condition, choices) ||
      rule.choice_ids.some((id) => !choices.some((c) => c.id === id))
    )
      return "invalid_replacement_rule";
  }
  return undefined;
}

//------------------------------------------------------------------------------
// Choice Replacement Request
//------------------------------------------------------------------------------

type ReplacementRequest = {
  answers: Answers;
  armor?: ReturnType<typeof collectArmor>;
  catalogue?: SheetCatalogue;
  choices: Choice[];
  illumination?: Illumination;
  level: number;
  replacements: Answers;
  rule: ReplacementRule;
  trigger: ReplacementRule["trigger"];
};

//------------------------------------------------------------------------------
// Apply One Replacement Rule for One Event
//------------------------------------------------------------------------------

export function replaceChoices({
  answers,
  armor,
  catalogue,
  illumination,
  choices,
  level,
  replacements,
  rule,
  trigger,
}: ReplacementRequest): Answers | undefined {
  if (rule.trigger !== trigger || validateReplacementRules([rule], choices)) return;
  const before = resolveChoices(choices, answers, level, catalogue, illumination, armor);
  if (!choiceConditionMet(rule.condition, before, level, illumination, armor)) return;
  const next = { ...answers, ...replacements };
  const after = resolveChoices(choices, next, level, catalogue, illumination, armor);
  let count = 0;
  for (const id of Object.keys(replacements)) {
    if (!rule.choice_ids.includes(id)) return;
    const old = before.answers.find((a) => a.choice.id === id);
    const current = after.answers.find((a) => a.choice.id === id);
    if (old?.status !== "complete" || current?.status !== "complete") return;
    // Reordering a multiple selection does not consume a replacement.
    count += current.selected.filter((value) => !old.selected.includes(value)).length;
  }
  return count > 0 && count <= rule.count ? next : undefined;
}
