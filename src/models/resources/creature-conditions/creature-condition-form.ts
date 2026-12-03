import z from "zod";
import { createForm } from "~/utils/form";
import {
  createResourceFormDataI18nValue,
  createResourceFormDataPatch,
  resourceFormDataSchema,
  resourceFormDataToResource,
} from "../resource-form";
import type { CreatureCondition } from "./creature-condition";

//------------------------------------------------------------------------------
// Creature Condition Form Data
//------------------------------------------------------------------------------

export const creatureConditionFormDataSchema = resourceFormDataSchema.extend({
  description: z.string().default(""),
});

export type CreatureConditionFormData = z.infer<typeof creatureConditionFormDataSchema>;

//------------------------------------------------------------------------------
// Creature Condition Form Data To Resource
//------------------------------------------------------------------------------

export function creatureConditionFormDataToResource(
  data: Partial<CreatureConditionFormData>,
  lang: string,
): Partial<CreatureCondition> {
  return createResourceFormDataPatch({
    ...resourceFormDataToResource(data, lang),
    description: createResourceFormDataI18nValue(data.description, lang),
  });
}

//------------------------------------------------------------------------------
// Creature Condition Form
//------------------------------------------------------------------------------

export const creatureConditionForm = createForm(
  "creature_condition",
  creatureConditionFormDataSchema.parse,
);
