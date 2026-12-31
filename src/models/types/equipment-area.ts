import { z } from "zod";
import { createTypeTranslationHooks } from "./_base";

//------------------------------------------------------------------------------
// Equipment Area
//------------------------------------------------------------------------------

export const equipmentAreaSchema = z.enum([
  "armor",
  "cloak",
  "clothing",
  "footwear",
  "headwear",
  "gloves",
  "accessory",
  "held",
]);
export type EquipmentArea = z.infer<typeof equipmentAreaSchema>;

//------------------------------------------------------------------------------
// Equipment Area Translation Hooks
//------------------------------------------------------------------------------

export const {
  useSortedOptions: useEquipmentAreaOptions,
  useTranslate: useTranslateEquipmentArea,
} = createTypeTranslationHooks(equipmentAreaSchema.options, {
  accessory: { en: "Accessories", it: "Accessori" },
  armor: { en: "Armor", it: "Armatura" },
  cloak: { en: "Cloak", it: "Mantello" },
  clothing: { en: "Clothing", it: "Abiti" },
  footwear: { en: "Footwear", it: "Calzature" },
  gloves: { en: "Gloves", it: "Guanti" },
  headwear: { en: "Headwear", it: "Copricapo" },
  held: { en: "Held items", it: "Impugnabili" },
});
