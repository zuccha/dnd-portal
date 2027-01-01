import { groupBenefits, matchesOption } from "../character-sheets/benefits/list";
import { explicitOptions } from "../character-sheets/choices/sources";
import { interpolateChoices } from "../character-sheets/choices/text";
import {
  formatDescription,
  localizeResourceText,
  type ResourceLocalizationContext,
} from "./localized-resource";
import type { Benefit } from "../character-sheets/benefit";
import type { ResolvedChoice } from "../character-sheets/choices/resolve";
import type { Choice } from "../character-sheets/choices/schema";

//------------------------------------------------------------------------------
// Describe Benefits
//------------------------------------------------------------------------------

export function describeBenefits(
  description: string,
  benefits: Benefit[],
  choices: Choice[],
  context: ResourceLocalizationContext,
) {
  if (!benefits.length) return description;
  return interpolateChoices(formatBenefitText(description, benefits, choices, context));
}

//------------------------------------------------------------------------------
// Format Benefit Text
//------------------------------------------------------------------------------

export function formatBenefitText(
  description: string,
  benefits: Benefit[],
  choices: Choice[],
  context: ResourceLocalizationContext,
  answers: ResolvedChoice[] = [],
) {
  function formatBenefit(benefit: Benefit) {
    const name = benefit.hide_name ? "" : localizeResourceText(benefit.name, context);
    const level = benefit.minimum_level;
    const title =
      level && level > 1 ? `${name} (${context.ti("level", String(level))})`.trim() : name;
    return [
      title && `**${title}.**`,
      contextualBenefitText(localizeResourceText(benefit.description, context), "description"),
    ]
      .filter(Boolean)
      .join(" ");
  }
  const entries = groupBenefits(benefits, choices).flatMap((entry) => {
    if (!("sources" in entry)) return [formatBenefit(entry)];
    const choice = entry;
    const name = localizeResourceText(choice.name, context);
    const description = localizeResourceText(choice.description, context);
    const heading = [name && `**${name}.**`, description].filter(Boolean).join(" ");

    const selected = answers.find((a) => a.choice.id === choice.id && a.status === "complete");
    const groups = explicitOptions(choice)
      .filter(
        (o) =>
          !selected || matchesOption({ group: { choice_id: choice.id, option_id: o.id } }, answers),
      )
      .map((o) => ({
        benefits: benefits.filter(
          (b) => b.group?.choice_id === choice.id && b.group.option_id === o.id,
        ),
        name: localizeResourceText(o.name, context) || o.key,
      }));
    return [
      heading,
      ...groups.flatMap((g) => [
        `• **${g.name}.**`,
        ...g.benefits.map((b) => `•• ${formatBenefit(b)}`),
      ]),
    ];
  });
  return formatDescription(description, ...entries);
}

//------------------------------------------------------------------------------
// Contextual Benefit Text
//------------------------------------------------------------------------------

export function contextualBenefitText(text: string, context: "description" | "benefit") {
  // A choice reference can contain its own fallback separator.
  return text.replace(
    /<<((?:\[\[[^\]]*\]\]|\[(?!\[)|[^[|<>\n])*)\|([^<>\n]*)>>/g,
    (_, description: string, benefit: string) =>
      context === "description" ? description : benefit,
  );
}
