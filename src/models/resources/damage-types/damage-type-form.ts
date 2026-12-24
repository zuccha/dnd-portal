import z from "zod";
import { createForm } from "~/utils/form";
import {
  createResourceFormDataPatch,
  resourceFormDataSchema,
  resourceFormDataToResource,
} from "../resource-form";
import type { DamageType } from "./damage-type";

//------------------------------------------------------------------------------
// Damage Type Form
//------------------------------------------------------------------------------

export const damageTypeFormDataSchema = resourceFormDataSchema.extend({});
export type DamageTypeFormData = z.infer<typeof damageTypeFormDataSchema>;

//------------------------------------------------------------------------------
// Damage Type Form Conversion
//------------------------------------------------------------------------------

export function damageTypeFormDataToResource(
  data: Partial<DamageTypeFormData>,
  lang: string,
): Partial<DamageType> {
  return createResourceFormDataPatch({ ...resourceFormDataToResource(data, lang) });
}

export const damageTypeForm = createForm("damage_type", damageTypeFormDataSchema.parse);
