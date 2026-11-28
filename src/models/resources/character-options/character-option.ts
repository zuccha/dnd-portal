import z from "zod";
import { i18nStringSchema } from "~/i18n/i18n-string";
import { characterLevelSchema } from "../../types/character-level";
import {
  type TranslationFields,
  defaultResource,
  resourceSchema,
  resourceTranslationFields,
} from "../resource";

//------------------------------------------------------------------------------
// Character Option
//------------------------------------------------------------------------------

export const characterOptionSchema = resourceSchema.extend({
  character_option_type_id: z.uuid().nullable().default(null),
  cost: z.number().int().nonnegative().nullish(),
  description: i18nStringSchema,
  kind: z.literal("character_option"),
  minimum_class_level: characterLevelSchema,
  prerequisite: i18nStringSchema,
});

export type CharacterOption = z.infer<typeof characterOptionSchema>;

//------------------------------------------------------------------------------
// Default Character Option
//------------------------------------------------------------------------------

export const defaultCharacterOption: CharacterOption = {
  ...defaultResource,
  character_option_type_id: null,
  cost: null,
  description: {},
  kind: "character_option",
  minimum_class_level: 0,
  prerequisite: {},
};

//------------------------------------------------------------------------------
// Character Option Translation Fields
//------------------------------------------------------------------------------

export const characterOptionTranslationFields: TranslationFields<CharacterOption>[] = [
  ...resourceTranslationFields,
  "description",
  "prerequisite",
];
