import z from "zod";
import { resourceFiltersSchema, resourceOrderOptions } from "../resource-filters";

//------------------------------------------------------------------------------
// Character Option Order Options
//------------------------------------------------------------------------------

export const characterOptionOrderOptions = resourceOrderOptions;

//------------------------------------------------------------------------------
// Character Option Filters
//------------------------------------------------------------------------------

export const characterOptionFiltersSchema = resourceFiltersSchema.extend({
  character_option_type_ids: z.record(z.uuid(), z.boolean().optional()).optional(),
});

export type CharacterOptionFilters = z.infer<typeof characterOptionFiltersSchema>;

//------------------------------------------------------------------------------
// Default Character Option Filters
//------------------------------------------------------------------------------

export const defaultCharacterOptionFilters: CharacterOptionFilters = {
  name: "",
  order_by: "name",
  order_dir: "asc",
};
