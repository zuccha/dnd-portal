import { z } from "zod";
import { creatureAlignmentSchema } from "../../types/creature-alignment";
import { creatureHabitatSchema } from "../../types/creature-habitat";
import { creatureSizeSchema } from "../../types/creature-size";
import { creatureTreasureSchema } from "../../types/creature-treasure";
import { creatureTypeSchema } from "../../types/creature-type";
import { resourceFiltersSchema, resourceOrderOptions } from "../resource-filters";

//------------------------------------------------------------------------------
// Creature Order Options
//------------------------------------------------------------------------------

export const creatureOrderOptions = resourceOrderOptions;

//------------------------------------------------------------------------------
// Creature Filters
//------------------------------------------------------------------------------

export const creatureFiltersSchema = resourceFiltersSchema.extend({
  alignment: z.partialRecord(creatureAlignmentSchema, z.boolean().optional()).optional(),
  habitats: z.partialRecord(creatureHabitatSchema, z.boolean().optional()).optional(),
  sizes: z.partialRecord(creatureSizeSchema, z.boolean().optional()).optional(),
  treasures: z.partialRecord(creatureTreasureSchema, z.boolean().optional()).optional(),
  types: z.partialRecord(creatureTypeSchema, z.boolean().optional()).optional(),

  challenge_rating_maximum: z.number(),
  challenge_rating_minimum: z.number(),
});

export type CreatureFilters = z.infer<typeof creatureFiltersSchema>;

//------------------------------------------------------------------------------
// Default Creature Filters
//------------------------------------------------------------------------------

export const defaultCreatureFilters: CreatureFilters = {
  name: "",
  order_by: "name",
  order_dir: "asc",

  alignment: {},
  habitats: {},
  sizes: {},
  treasures: {},
  types: {},

  challenge_rating_maximum: 30,
  challenge_rating_minimum: 0,
};
