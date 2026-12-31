import z from "zod";
import { itemTypeSchema } from "../../../types/item-type";
import { defaultEquipment, equipmentSchema, equipmentTranslationFields } from "../equipment";
import { equipmentUsageSchema } from "../equipment-usage";
import type { TranslationFields } from "../../resource";

//------------------------------------------------------------------------------
// Item
//------------------------------------------------------------------------------

export const itemSchema = equipmentSchema.extend({
  ...equipmentUsageSchema.shape,
  charges: z.number().nullish(),
  is_consumable: z.boolean(),
  kind: z.literal("item"),
  type: itemTypeSchema,
});

export type Item = z.infer<typeof itemSchema>;

//------------------------------------------------------------------------------
// Default Item
//------------------------------------------------------------------------------

export const defaultItem: Item = {
  ...defaultEquipment,

  charges: 0,
  is_consumable: false,
  ...equipmentUsageSchema.parse({}),
  kind: "item",
  type: "other",
};

//------------------------------------------------------------------------------
// Item Translation Fields
//------------------------------------------------------------------------------

export const itemTranslationFields: TranslationFields<Item>[] = [...equipmentTranslationFields];
