import z from "zod";
import { i18nStringSchema } from "~/i18n/i18n-string";
import {
  type TranslationFields,
  defaultResource,
  resourceSchema,
  resourceTranslationFields,
} from "../resource";

//------------------------------------------------------------------------------
// Character Option Type
//------------------------------------------------------------------------------

export const characterOptionTypeSchema = resourceSchema.extend({
  currency: i18nStringSchema.default({}),
  currency_plural: i18nStringSchema.default({}),
  kind: z.literal("character_option_type"),
});

export type CharacterOptionType = z.infer<typeof characterOptionTypeSchema>;

//------------------------------------------------------------------------------
// Default Character Option Type
//------------------------------------------------------------------------------

export const defaultCharacterOptionType: CharacterOptionType = {
  ...defaultResource,
  currency: {},
  currency_plural: {},
  kind: "character_option_type",
};

//------------------------------------------------------------------------------
// Character Option Type Translation Fields
//------------------------------------------------------------------------------

export const characterOptionTypeTranslationFields: TranslationFields<CharacterOptionType>[] = [
  ...resourceTranslationFields,
  "currency",
  "currency_plural",
];
