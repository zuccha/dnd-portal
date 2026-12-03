import z from "zod";
import { i18nStringSchema } from "~/i18n/i18n-string";
import { defaultResource, resourceSchema } from "../resource";

//------------------------------------------------------------------------------
// Weapon Mastery
//------------------------------------------------------------------------------

export const weaponMasterySchema = resourceSchema.extend({
  description: i18nStringSchema,
  kind: z.literal("weapon_mastery"),
});

export type WeaponMastery = z.infer<typeof weaponMasterySchema>;

//------------------------------------------------------------------------------
// Default Weapon Mastery
//------------------------------------------------------------------------------

export const defaultWeaponMastery: WeaponMastery = {
  ...defaultResource,
  description: {},
  kind: "weapon_mastery",
};
