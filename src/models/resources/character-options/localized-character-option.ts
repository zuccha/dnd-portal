import { useMemo } from "react";
import z from "zod";
import { translate } from "~/i18n/i18n-string";
import { characterOptionTypeStore } from "../character-option-types/character-option-type-store";
import {
  type ResourceLocalizationContext,
  localizeResource,
  localizedFieldSchema,
  localizedResourceLinkSchema,
  localizedResourceSchema,
  useResourceLocalizationContext,
  localizeResourceText,
} from "../localized-resource";
import { type CharacterOption, characterOptionSchema } from "./character-option";

//------------------------------------------------------------------------------
// Character Option Type Hook
//------------------------------------------------------------------------------

const useCharacterOptionTypes = characterOptionTypeStore.useResources;

//------------------------------------------------------------------------------
// Localized Character Option
//------------------------------------------------------------------------------

export const localizedCharacterOptionSchema = localizedResourceSchema(
  characterOptionSchema,
  z.literal("character_option"),
).extend({
  character_option_type: localizedResourceLinkSchema(z.literal("character_option_type"))
    .extend({
      currency: z.string(),
      currency_plural: z.string(),
    })
    .nullable(),
  character_option_type_name: z.string().default(""),
  cost: localizedFieldSchema.extend({ amount: z.string() }),
  minimum_class_level: localizedFieldSchema.extend({ value_with_label: z.string() }),
  prerequisite: localizedFieldSchema,
});

export type LocalizedCharacterOption = z.infer<typeof localizedCharacterOptionSchema>;

//------------------------------------------------------------------------------
// Character Option Localization Context
//------------------------------------------------------------------------------

type CharacterOptionLocalizationContext = ResourceLocalizationContext & {
  characterOptionTypeName: string;
  currency: string;
  currencyPlural: string;
};

//------------------------------------------------------------------------------
// Use Character Option Localization Context
//------------------------------------------------------------------------------

export function useCharacterOptionLocalizationContext(
  characterOption: CharacterOption,
): CharacterOptionLocalizationContext {
  const context = useResourceLocalizationContext(i18nContext);
  const optionTypes = useCharacterOptionTypes(
    characterOption.character_option_type_id ? [characterOption.character_option_type_id] : [],
  );
  const optionType = optionTypes[0];
  const characterOptionTypeName = translate(optionType?.name ?? {}, context.lang);
  const currency = translate(optionType?.currency ?? {}, context.lang);
  const currencyPlural = translate(optionType?.currency_plural ?? {}, context.lang);

  return useMemo(
    () => ({ ...context, characterOptionTypeName, currency, currencyPlural }),
    [characterOptionTypeName, context, currency, currencyPlural],
  );
}

//------------------------------------------------------------------------------
// Localize Character Option
//------------------------------------------------------------------------------

export function localizeCharacterOption(
  characterOption: CharacterOption,
  context: CharacterOptionLocalizationContext,
): LocalizedCharacterOption {
  const prerequisite = translate(characterOption.prerequisite, context.lang);
  const typeName = characterOption.character_option_type_id
    ? context.characterOptionTypeName || context.t("missing_type")
    : "";
  const cost = characterOption.cost;
  const currency = cost === 1 ? context.currency : context.currencyPlural || context.currency;
  const costAmount = cost === null || cost === undefined ? "" : `${cost}`;
  const costValue = costAmount
    ? currency
      ? context.ti("cost_with_currency", costAmount, currency)
      : costAmount
    : "";

  return {
    ...localizeResource(characterOption, context),
    description: localizeResourceText(characterOption.description, context),
    descriptor: typeName || context.t("character_option"),

    character_option_type: characterOption.character_option_type_id
      ? {
          currency: context.currency,
          currency_plural: context.currencyPlural,
          id: characterOption.character_option_type_id,
          kind: "character_option_type",
          name: typeName,
        }
      : null,
    character_option_type_name: typeName,
    cost: {
      amount: costAmount,
      label: context.t("cost"),
      value: costValue,
    },
    minimum_class_level: {
      label: context.t("minimum_class_level"),
      value: characterOption.minimum_class_level ? `${characterOption.minimum_class_level}` : "",
      value_with_label: characterOption.minimum_class_level
        ? context.ti("minimum_class_level_with_value", `${characterOption.minimum_class_level}`)
        : "",
    },
    prerequisite: {
      label: context.t("prerequisite"),
      value: prerequisite,
    },
  };
}

//------------------------------------------------------------------------------
// I18n Context
//------------------------------------------------------------------------------

const i18nContext = {
  character_option: {
    en: "Character Option",
    it: "Opzione del Personaggio",
  },
  cost: {
    en: "Cost",
    it: "Costo",
  },
  cost_with_currency: {
    en: "<1> <2>",
    it: "<1> <2>",
  },
  minimum_class_level: {
    en: "Minimum Class Level",
    it: "Livello Minimo di Classe",
  },
  minimum_class_level_with_value: {
    en: "Level <1>",
    it: "Livello <1>°",
  },
  missing_type: {
    en: "Missing type",
    it: "Tipo mancante",
  },
  prerequisite: {
    en: "Prerequisite",
    it: "Prerequisito",
  },
};
