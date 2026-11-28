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

//------------------------------------------------------------------------------
// Character Option Type IDs
//------------------------------------------------------------------------------

export const characterOptionTypeIdByLegacyKind = {
  eldritch_invocation: "6d2292aa-19c6-4a95-9be9-b070c8455731",
  maneuver: "7a0b79dc-6ee4-43f1-a76a-218648b31964",
  metamagic: "852cf8a8-d526-4e18-a41d-f5265c5687d8",
} as const;
