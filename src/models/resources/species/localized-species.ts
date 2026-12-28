import { useMemo } from "react";
import z from "zod";
import { useFormatCmWithUnit } from "~/measures/distance";
import { optionEntries } from "../../character-sheets/benefits/list";
import { interpolateChoices } from "../../character-sheets/choices/text";
import { useTranslateCreatureSize } from "../../types/creature-size";
import { useTranslateCreatureType } from "../../types/creature-type";
import {
  type ResourceLocalizationContext,
  formatDescription,
  localizeResource,
  localizeResourceText,
  localizedFieldSchema,
  localizedResourceSchema,
  useResourceLocalizationContext,
} from "../localized-resource";
import { type Species, speciesSchema } from "./species";
import type { RelatedResourceEntries } from "../../catalogue/resource-relations";
import type { Benefit } from "../../character-sheets/benefit";

//------------------------------------------------------------------------------
// Localized Species
//------------------------------------------------------------------------------

export const localizedSpeciesSchema = localizedResourceSchema(
  speciesSchema,
  z.literal("species"),
).extend({
  sizes: localizedFieldSchema,
  speed: localizedFieldSchema,
  type: localizedFieldSchema,
});

export type LocalizedSpecies = z.infer<typeof localizedSpeciesSchema>;

//------------------------------------------------------------------------------
// Species Localization Context
//------------------------------------------------------------------------------

type SpeciesLocalizationContext = ResourceLocalizationContext & {
  formatCm: ReturnType<typeof useFormatCmWithUnit>;
  translateCreatureSize: ReturnType<typeof useTranslateCreatureSize>;
  translateCreatureType: ReturnType<typeof useTranslateCreatureType>;
};

//------------------------------------------------------------------------------
// Use Species Localization Context
//------------------------------------------------------------------------------

export function useSpeciesLocalizationContext(
  _species: Species,
  _related: RelatedResourceEntries<"species">,
): SpeciesLocalizationContext {
  const context = useResourceLocalizationContext(i18nContext);

  const translateCreatureSize = useTranslateCreatureSize(context.lang);
  const translateCreatureType = useTranslateCreatureType(context.lang);

  const formatCm = useFormatCmWithUnit(context.system === "metric" ? "m" : "ft");

  return useMemo(
    () => ({
      ...context,
      formatCm,
      translateCreatureSize,
      translateCreatureType,
    }),
    [context, formatCm, translateCreatureSize, translateCreatureType],
  );
}

//------------------------------------------------------------------------------
// Localize Species
//------------------------------------------------------------------------------

export function localizeSpecies(
  species: Species,
  context: SpeciesLocalizationContext,
): LocalizedSpecies {
  const sizes = species.sizes.map(context.translateCreatureSize).join("/");
  const type = context.translateCreatureType(species.type);
  const speed = context.formatCm(species.speed);
  const localized = localizeResource(species, context);
  function formatBenefit(benefit: Benefit) {
    const name = localizeResourceText(benefit.name, context);
    const level = benefit.minimum_level;
    const title = level && level > 1 ? `${name} (${context.ti("level", String(level))})` : name;
    return [title && `**${title}.**`, localizeResourceText(benefit.description, context)]
      .filter(Boolean)
      .join(" ");
  }
  const entries = species.benefits.flatMap((entry) => {
    if (entry.value.requires_option) return [];
    if (entry.type === "benefit") return [formatBenefit(entry.value)];
    const choice = entry.value;
    const name = localizeResourceText(choice.name, context);
    const description = localizeResourceText(choice.description, context);
    const heading = [name && `**${name}.**`, description].filter(Boolean).join(" ");
    if (choice.type !== "explicit") return [heading];
    const groups = choice.options.map((o) => ({
      benefits: optionEntries(species.benefits, choice.id, o.id),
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

  return {
    ...localized,
    description: interpolateChoices(formatDescription(localized.description, ...entries)),
    descriptor: context.ti("descriptor", sizes, type),

    sizes: { label: context.t("sizes"), value: sizes },
    speed: { label: context.t("speed"), value: speed },
    type: { label: context.t("type"), value: type },
  };
}

//------------------------------------------------------------------------------
// I18n Context
//------------------------------------------------------------------------------

const i18nContext = {
  level: { en: "Level <1>", it: "Livello <1>" },
  descriptor: {
    en: "<1> <2>", // 1 = sizes, 2 = type
    it: "<2> <1>", // 1 = sizes, 2 = type
  },
  sizes: {
    en: "Sizes",
    it: "Taglie",
  },
  speed: {
    en: "Speed",
    it: "Velocità",
  },
  type: {
    en: "Type",
    it: "Tipo",
  },
};
