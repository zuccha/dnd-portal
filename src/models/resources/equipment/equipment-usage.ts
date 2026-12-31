import { z } from "zod";
import { equipmentAreaSchema } from "../../types/equipment-area";
import type { Armor } from "./armors/armor";
import type { Item } from "./items/item";
import type { Tool } from "./tools/tool";
import type { Weapon } from "./weapons/weapon";

//------------------------------------------------------------------------------
// Equipment Usage
//------------------------------------------------------------------------------

export const equipmentUsageSchema = z.object({
  equipment_area: equipmentAreaSchema.nullable().default(null),
  equipment_cost: z.number().int().positive().default(1),
});
export type EquipmentUsage = z.infer<typeof equipmentUsageSchema>;

//------------------------------------------------------------------------------
// Resolve Equipment Usage
//------------------------------------------------------------------------------

export function getEquipmentUsage(resource: Armor | Item | Tool | Weapon): EquipmentUsage {
  switch (resource.kind) {
    case "weapon":
      return {
        equipment_area: "held",
        equipment_cost: resource.properties.includes("two-handed") ? 2 : 1,
      };
    case "armor":
      return { equipment_area: resource.type === "shield" ? "held" : "armor", equipment_cost: 1 };
    default:
      return { equipment_area: resource.equipment_area, equipment_cost: resource.equipment_cost };
  }
}
