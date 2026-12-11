import z from "zod";
import { createForm } from "~/utils/form";
import {
  createResourceFormDataPatch,
  resourceFormDataSchema,
  resourceFormDataToResource,
} from "../resource-form";
import type { CreatureCondition } from "./creature-condition";

//------------------------------------------------------------------------------
// Creature Condition Form Data
//------------------------------------------------------------------------------

export const creatureConditionFormDataSchema = resourceFormDataSchema.extend({});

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
  });
}

//------------------------------------------------------------------------------
// Creature Condition Form
//------------------------------------------------------------------------------

export const creatureConditionForm = createForm(
  "creature_condition",
  creatureConditionFormDataSchema.parse,
);
