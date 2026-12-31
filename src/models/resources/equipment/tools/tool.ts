import z from "zod";
import { i18nStringSchema } from "~/i18n/i18n-string";
import { creatureAbilitySchema } from "../../../types/creature-ability";
import { toolTypeSchema } from "../../../types/tool-type";
import { defaultEquipment, equipmentSchema, equipmentTranslationFields } from "../equipment";
import { equipmentUsageSchema } from "../equipment-usage";
import type { TranslationFields } from "../../resource";

//------------------------------------------------------------------------------
// Tool
//------------------------------------------------------------------------------

export const toolSchema = equipmentSchema.extend({
  ...equipmentUsageSchema.shape,
  ability: creatureAbilitySchema,
  craft_ids: z.array(z.uuid()),
  kind: z.literal("tool"),
  type: toolTypeSchema,
  utilize: i18nStringSchema,
});

export type Tool = z.infer<typeof toolSchema>;

//------------------------------------------------------------------------------
// Default Tool
//------------------------------------------------------------------------------

export const defaultTool: Tool = {
  ...defaultEquipment,
  ability: "strength",
  craft_ids: [],
  ...equipmentUsageSchema.parse({}),
  kind: "tool",
  type: "other",
  utilize: {},
};

//------------------------------------------------------------------------------
// Tool Translation Fields
//------------------------------------------------------------------------------

export const toolTranslationFields: TranslationFields<Tool>[] = [
  ...equipmentTranslationFields,
  "utilize",
];
