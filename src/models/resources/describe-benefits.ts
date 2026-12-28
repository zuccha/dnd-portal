import { optionEntries } from "../character-sheets/benefits/list";
import { interpolateChoices } from "../character-sheets/choices/text";
import {
  formatDescription,
  localizeResourceText,
  type ResourceLocalizationContext,
} from "./localized-resource";
import type { Benefit, BenefitEntry } from "../character-sheets/benefit";

//------------------------------------------------------------------------------
// Describe Benefits
//------------------------------------------------------------------------------

export function describeBenefits(
  description: string,
  benefits: BenefitEntry[],
  context: ResourceLocalizationContext,
) {
  if (!benefits.length) return description;
  function formatBenefit(benefit: Benefit) {
    const name = localizeResourceText(benefit.name, context);
    const level = benefit.minimum_level;
    const title = level && level > 1 ? `${name} (${context.ti("level", String(level))})` : name;
    return [title && `**${title}.**`, localizeResourceText(benefit.description, context)]
      .filter(Boolean)
      .join(" ");
  }
  const entries = benefits.flatMap((entry) => {
    if (entry.value.requires_option) return [];
    if (entry.type === "benefit") return [formatBenefit(entry.value)];
    const choice = entry.value;
    const name = localizeResourceText(choice.name, context);
    const description = localizeResourceText(choice.description, context);
    const heading = [name && `**${name}.**`, description].filter(Boolean).join(" ");
    if (choice.type !== "explicit") return [heading];
    const groups = choice.options.map((o) => ({
      benefits: optionEntries(benefits, choice.id, o.id),
      name: localizeResourceText(o.name, context) || o.key,
    }));
    if (!groups.some((g) => g.benefits.length))
      return [
        description.includes(":::table")
          ? heading
          : `${heading} ${groups.map((g) => g.name).join("; ")}`,
      ];
    return [
      heading,
      ...groups.flatMap((g) => [
        `• **${g.name}.**`,
        ...g.benefits.map(
          (b) =>
            `•• ${b.type === "benefit" ? formatBenefit(b.value) : `**${localizeResourceText(b.value.name, context)}.** ${localizeResourceText(b.value.description, context)}`}`,
        ),
      ]),
    ];
  });
  return interpolateChoices(formatDescription(description, ...entries));
}
