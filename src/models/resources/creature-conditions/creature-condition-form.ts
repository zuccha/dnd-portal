import z from "zod";
import { createForm } from "~/utils/form";
import {
  createResourceFormDataPatch,
  resourceFormDataSchema,
  resourceFormDataToResource,
} from "../resource-form";
import { creatureConditionSchema, type CreatureCondition } from "./creature-condition";

//------------------------------------------------------------------------------
// Creature Condition Form Data
//------------------------------------------------------------------------------

export const creatureConditionFormDataSchema = resourceFormDataSchema.extend({
  max_level: creatureConditionSchema.shape.max_level,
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
    max_level: data.max_level,
  });
}

//------------------------------------------------------------------------------
// Creature Condition Form
//------------------------------------------------------------------------------

export const creatureConditionForm = createForm(
  "creature_condition",
  creatureConditionFormDataSchema.parse,
);
