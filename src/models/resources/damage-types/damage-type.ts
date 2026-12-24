import z from "zod";
import { defaultResource, resourceSchema } from "../resource";

//------------------------------------------------------------------------------
// Damage Type
//------------------------------------------------------------------------------

export const damageTypeSchema = resourceSchema.extend({ kind: z.literal("damage_type") });
export type DamageType = z.infer<typeof damageTypeSchema>;

//------------------------------------------------------------------------------
// Default Damage Type
//------------------------------------------------------------------------------

export const defaultDamageType: DamageType = { ...defaultResource, kind: "damage_type" };
