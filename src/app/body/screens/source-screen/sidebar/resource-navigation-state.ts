import z from "zod";
import { createLocalStore } from "~/store/local-store";

//------------------------------------------------------------------------------
// Resource Navigation Tab
//------------------------------------------------------------------------------

export const resourceNavigationTabSchema = z.enum(["resources", "decks", "sheets"]);

export type ResourceNavigationTab = z.infer<typeof resourceNavigationTabSchema>;

//------------------------------------------------------------------------------
// Resource Navigation Tab Store
//------------------------------------------------------------------------------

export const resourceNavigationTabStore = createLocalStore<ResourceNavigationTab>(
  "sidebar.resource_tab",
  "resources",
  resourceNavigationTabSchema.parse,
);
