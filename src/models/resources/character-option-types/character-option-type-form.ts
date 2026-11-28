import z from "zod";
import { createForm } from "~/utils/form";
import {
  createResourceFormDataI18nValue,
  createResourceFormDataPatch,
  resourceFormDataSchema,
  resourceFormDataToResource,
} from "../resource-form";
import type { CharacterOptionType } from "./character-option-type";

//------------------------------------------------------------------------------
// Character Option Type Form Data
//------------------------------------------------------------------------------

export const characterOptionTypeFormDataSchema = resourceFormDataSchema.extend({
  currency: z.string().default(""),
  currency_plural: z.string().default(""),
});

export type CharacterOptionTypeFormData = typeof characterOptionTypeFormDataSchema._output;

//------------------------------------------------------------------------------
// Character Option Type Form Data To Resource
//------------------------------------------------------------------------------

export function characterOptionTypeFormDataToResource(
  data: Partial<CharacterOptionTypeFormData>,
  lang: string,
): Partial<CharacterOptionType> {
  return createResourceFormDataPatch({
    ...resourceFormDataToResource(data, lang),
    currency: createResourceFormDataI18nValue(data.currency, lang),
    currency_plural: createResourceFormDataI18nValue(data.currency_plural, lang),
  });
}

//------------------------------------------------------------------------------
// Character Option Type Form
//------------------------------------------------------------------------------

export const characterOptionTypeForm = createForm(
  "character_option_type",
  characterOptionTypeFormDataSchema.parse,
);
