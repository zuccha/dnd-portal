import z from "zod";
import { i18nStringSchema } from "~/i18n/i18n-string";
import {
  benefitListSchema,
  choiceListSchema,
  counterListSchema,
} from "../../character-sheets/benefit";
import { replacementRulesSchema } from "../../character-sheets/choices/schema";
import { equipmentRaritySchema } from "../../types/equipment-rarity";
import {
  type TranslationFields,
  defaultResource,
  resourceSchema,
  resourceTranslationFields,
} from "../resource";

//------------------------------------------------------------------------------
// Equipment
//------------------------------------------------------------------------------

export const equipmentSchema = resourceSchema.extend({
  attunement_notes: i18nStringSchema,
  benefits: benefitListSchema,
  choices: choiceListSchema,
  counters: counterListSchema,
  container: z
    .object({
      capacity: z.union([z.enum(["unspecified", "unlimited"]), z.number().positive()]),
      weight_multiplier: z.number().nonnegative(),
    })
    .nullable()
    .default(null),
  cost: z.number().nullable(),
  is_magic: z.boolean(),
  kind: z.enum(["armor", "item", "tool", "weapon"]),
  modifier_ids: z.array(z.uuid()),
  rarity: equipmentRaritySchema,
  replacement_rules: replacementRulesSchema,
  required_attunement_slots: z.number(),
  variant_base_id: z.uuid().nullish(),
  variant_modifier_ids: z.array(z.uuid()).default([]),
  weight: z.number().nullable(),
});

export type Equipment = z.infer<typeof equipmentSchema>;

//------------------------------------------------------------------------------
// Default Equipment
//------------------------------------------------------------------------------

export const defaultEquipment: Omit<Equipment, "kind"> = {
  ...defaultResource,
  attunement_notes: {},
  benefits: [],
  choices: [],
  counters: [],
  container: null,
  cost: 0,
  is_magic: false,
  modifier_ids: [],
  rarity: "common",
  replacement_rules: [],
  required_attunement_slots: 0,
  variant_base_id: undefined,
  variant_modifier_ids: [],
  weight: 0,
};

//------------------------------------------------------------------------------
// Equipment Translation Fields
//------------------------------------------------------------------------------

export const equipmentTranslationFields: TranslationFields<Equipment>[] = [
  ...resourceTranslationFields,
  "attunement_notes",
];
