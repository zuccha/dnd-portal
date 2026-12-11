import z from "zod";
import { createForm } from "~/utils/form";
import {
  createResourceFormDataPatch,
  resourceFormDataSchema,
  resourceFormDataToResource,
} from "../resource-form";
import type { WeaponMastery } from "./weapon-mastery";

//------------------------------------------------------------------------------
// Weapon Mastery Form Data
//------------------------------------------------------------------------------

export const weaponMasteryFormDataSchema = resourceFormDataSchema.extend({});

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
  });
}

//------------------------------------------------------------------------------
// Weapon Mastery Form
//------------------------------------------------------------------------------

export const weaponMasteryForm = createForm("weapon_mastery", weaponMasteryFormDataSchema.parse);
