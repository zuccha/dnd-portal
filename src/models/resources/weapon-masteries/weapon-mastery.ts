import z from "zod";
import { defaultResource, resourceSchema } from "../resource";

//------------------------------------------------------------------------------
// Weapon Mastery
//------------------------------------------------------------------------------

export const weaponMasterySchema = resourceSchema.extend({
  kind: z.literal("weapon_mastery"),
});

export type WeaponMastery = z.infer<typeof weaponMasterySchema>;

//------------------------------------------------------------------------------
// Default Weapon Mastery
//------------------------------------------------------------------------------

export const defaultWeaponMastery: WeaponMastery = {
  ...defaultResource,
  kind: "weapon_mastery",
};
