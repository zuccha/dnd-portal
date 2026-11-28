import z from "zod";
import { translate } from "~/i18n/i18n-string";
import {
  type ResourceLocalizationContext,
  localizeResource,
  localizedFieldSchema,
  localizedResourceSchema,
  useResourceLocalizationContext,
} from "../localized-resource";
import { type CharacterOptionType, characterOptionTypeSchema } from "./character-option-type";

//------------------------------------------------------------------------------
// Localized Character Option Type
//------------------------------------------------------------------------------

export const localizedCharacterOptionTypeSchema = localizedResourceSchema(
  characterOptionTypeSchema,
  z.literal("character_option_type"),
).extend({
  currency: localizedFieldSchema,
  currency_plural: localizedFieldSchema,
});

export type LocalizedCharacterOptionType = z.infer<typeof localizedCharacterOptionTypeSchema>;

//------------------------------------------------------------------------------
// Use Character Option Type Localization Context
//------------------------------------------------------------------------------

export function useCharacterOptionTypeLocalizationContext(
  _optionType: CharacterOptionType,
): ResourceLocalizationContext {
  return useResourceLocalizationContext(i18nContext);
}

//------------------------------------------------------------------------------
// Localize Character Option Type
//------------------------------------------------------------------------------

export function localizeCharacterOptionType(
  optionType: CharacterOptionType,
  context: ResourceLocalizationContext,
): LocalizedCharacterOptionType {
  return {
    ...localizeResource(optionType, context),

    currency: {
      label: context.t("currency"),
      value: translate(optionType.currency, context.lang),
    },
    currency_plural: {
      label: context.t("currency_plural"),
      value: translate(optionType.currency_plural, context.lang),
    },
  };
}

//------------------------------------------------------------------------------
// I18n Context
//------------------------------------------------------------------------------

const i18nContext = {
  currency: {
    en: "Currency",
    it: "Valuta",
  },
  currency_plural: {
    en: "Currency (Plural)",
    it: "Valuta (Plurale)",
  },
};
