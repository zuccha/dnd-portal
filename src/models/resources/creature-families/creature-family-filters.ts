import { z } from "zod";
import { creatureHabitatSchema } from "../../types/creature-habitat";
import { creatureTreasureSchema } from "../../types/creature-treasure";
import { resourceFiltersSchema, resourceOrderOptions } from "../resource-filters";

//------------------------------------------------------------------------------
// Creature Family Order Options
//------------------------------------------------------------------------------

export const creatureFamilyOrderOptions = resourceOrderOptions;

//------------------------------------------------------------------------------
// Creature Family Filters
//------------------------------------------------------------------------------

export const creatureFamilyFiltersSchema = resourceFiltersSchema.extend({
  habitats: z.partialRecord(creatureHabitatSchema, z.boolean().optional()).default({}),
  plane_ids: z.partialRecord(z.uuid(), z.boolean().optional()).default({}),
  treasures: z.partialRecord(creatureTreasureSchema, z.boolean().optional()).default({}),
});

export type CreatureFamilyFilters = z.infer<typeof creatureFamilyFiltersSchema>;

//------------------------------------------------------------------------------
// Default Creature Family Filters
//------------------------------------------------------------------------------

export const defaultCreatureFamilyFilters: CreatureFamilyFilters = {
  habitats: {},
  name: "",
  order_by: "name",
  order_dir: "asc",
  plane_ids: {},
  treasures: {},
};
