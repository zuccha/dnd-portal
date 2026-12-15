import z from "zod";
import { i18nStringSchema } from "~/i18n/i18n-string";
import { creatureHabitatSchema } from "../../types/creature-habitat";
import { creatureTreasureSchema } from "../../types/creature-treasure";
import {
  type TranslationFields,
  defaultResource,
  resourceSchema,
  resourceTranslationFields,
} from "../resource";

//------------------------------------------------------------------------------
// Creature Family
//------------------------------------------------------------------------------

export const creatureFamilySchema = resourceSchema.extend({
  habitats: z.array(creatureHabitatSchema).default([]),
  kind: z.literal("creature_family"),
  lair_effects: i18nStringSchema.default({}),
  plane_ids: z.array(z.uuid()).default([]),
  treasures: z.array(creatureTreasureSchema).default([]),
});

//------------------------------------------------------------------------------
// Creature Family
//------------------------------------------------------------------------------

export type CreatureFamily = z.infer<typeof creatureFamilySchema>;

//------------------------------------------------------------------------------
// Default Creature Family
//------------------------------------------------------------------------------

export const defaultCreatureFamily: CreatureFamily = {
  ...defaultResource,
  habitats: [],
  kind: "creature_family",
  lair_effects: {},
  plane_ids: [],
  treasures: [],
};

//------------------------------------------------------------------------------
// Creature Family Translation Fields
//------------------------------------------------------------------------------

export const creatureFamilyTranslationFields: TranslationFields<CreatureFamily>[] = [
  ...resourceTranslationFields,
  "lair_effects",
];
