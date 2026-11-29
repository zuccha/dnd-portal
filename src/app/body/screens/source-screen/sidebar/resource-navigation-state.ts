import z from "zod";
import { createLocalStore } from "~/store/local-store";

//------------------------------------------------------------------------------
// Resource Navigation Tab
//------------------------------------------------------------------------------

export type ResourceNavigationTab = "resources" | "decks";

//------------------------------------------------------------------------------
// Resource Navigation Tab Store
//------------------------------------------------------------------------------

export const resourceNavigationTabStore = createLocalStore<ResourceNavigationTab>(
  "sidebar.resource_tab",
  "resources",
  z.enum(["resources", "decks"]).parse,
);
