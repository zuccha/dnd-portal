import z from "zod";
import { createForm } from "~/utils/form";
import { characterLevelSchema } from "../../types/character-level";
import {
  createResourceFormDataI18nValue,
  createResourceFormDataPatch,
  resourceFormDataSchema,
  resourceFormDataToResource,
} from "../resource-form";
import type { CharacterOption } from "./character-option";

//------------------------------------------------------------------------------
// Character Option Form Data
//------------------------------------------------------------------------------

export const characterOptionFormDataSchema = resourceFormDataSchema.extend({
  character_option_type_id: z.uuid().nullable().default(null),
  cost: z.number().int().nonnegative().default(0),
  description: z.string().default(""),
  minimum_class_level: characterLevelSchema.default(0),
  prerequisite: z.string().default(""),
});

export type CharacterOptionFormData = z.infer<typeof characterOptionFormDataSchema>;

//------------------------------------------------------------------------------
// Character Option Form Data To Resource
//------------------------------------------------------------------------------

export function characterOptionFormDataToResource(
  data: Partial<CharacterOptionFormData>,
  lang: string,
): Partial<CharacterOption> {
  return createResourceFormDataPatch({
    ...resourceFormDataToResource(data, lang),
    character_option_type_id: data.character_option_type_id,
    cost: data.cost ? data.cost : null,
    description: createResourceFormDataI18nValue(data.description, lang),
    minimum_class_level: data.minimum_class_level,
    prerequisite: createResourceFormDataI18nValue(data.prerequisite, lang),
  });
}

//------------------------------------------------------------------------------
// Character Option Form
//------------------------------------------------------------------------------

export const characterOptionForm = createForm(
  "character_option",
  characterOptionFormDataSchema.parse,
);
