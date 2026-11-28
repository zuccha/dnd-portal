import z from "zod";
import { resourceFiltersSchema, resourceOrderOptions } from "../resource-filters";

//------------------------------------------------------------------------------
// Character Option Type Order Options
//------------------------------------------------------------------------------

export const characterOptionTypeOrderOptions = resourceOrderOptions;

//------------------------------------------------------------------------------
// Character Option Type Filters
//------------------------------------------------------------------------------

export const characterOptionTypeFiltersSchema = resourceFiltersSchema;

export type CharacterOptionTypeFilters = z.infer<typeof characterOptionTypeFiltersSchema>;

//------------------------------------------------------------------------------
// Default Character Option Type Filters
//------------------------------------------------------------------------------

export const defaultCharacterOptionTypeFilters: CharacterOptionTypeFilters = {
  name: "",
  order_by: "name",
  order_dir: "asc",
};
