import { useMemo } from "react";
import z from "zod";
import { useFormatCmWithUnit } from "~/measures/distance";
import { useTranslateCreatureSize } from "../../types/creature-size";
import { useTranslateCreatureType } from "../../types/creature-type";
import {
  type ResourceLocalizationContext,
  localizeResource,
  localizedFieldSchema,
  localizedResourceSchema,
  useResourceLocalizationContext,
  localizeResourceText,
} from "../localized-resource";
import { type Species, speciesSchema } from "./species";
import type { RelatedResourceEntries } from "../../catalogue/resource-relations";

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
  const description = localizeResourceText(species.description, context);
  const sizes = species.sizes.map(context.translateCreatureSize).join("/");
  const type = context.translateCreatureType(species.type);
  const speed = context.formatCm(species.speed);

  return {
    ...localizeResource(species, context),
    descriptor: context.ti("descriptor", sizes, type),
    description,

    sizes: { label: context.t("sizes"), value: sizes },
    speed: { label: context.t("speed"), value: speed },
    type: { label: context.t("type"), value: type },
  };
}

//------------------------------------------------------------------------------
// I18n Context
//------------------------------------------------------------------------------

const i18nContext = {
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
