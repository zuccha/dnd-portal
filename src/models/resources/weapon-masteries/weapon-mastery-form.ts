import z from "zod";
import { createForm } from "~/utils/form";
import {
  createResourceFormDataI18nValue,
  createResourceFormDataPatch,
  resourceFormDataSchema,
  resourceFormDataToResource,
} from "../resource-form";
import type { WeaponMastery } from "./weapon-mastery";

//------------------------------------------------------------------------------
// Weapon Mastery Form Data
//------------------------------------------------------------------------------

export const weaponMasteryFormDataSchema = resourceFormDataSchema.extend({
  description: z.string().default(""),
});

export type WeaponMasteryFormData = z.infer<typeof weaponMasteryFormDataSchema>;

//------------------------------------------------------------------------------
// Weapon Mastery Form Data To Resource
//------------------------------------------------------------------------------

export function weaponMasteryFormDataToResource(
  data: Partial<WeaponMasteryFormData>,
  lang: string,
): Partial<WeaponMastery> {
  return createResourceFormDataPatch({
    ...resourceFormDataToResource(data, lang),
    description: createResourceFormDataI18nValue(data.description, lang),
  });
}

//------------------------------------------------------------------------------
// Weapon Mastery Form
//------------------------------------------------------------------------------

export const weaponMasteryForm = createForm("weapon_mastery", weaponMasteryFormDataSchema.parse);
