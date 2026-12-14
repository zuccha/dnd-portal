import { resourceTranslationFields } from "../resource";
import { resourceFiltersSchema, resourceOrderOptions } from "../resource-filters";
import { createResourceStore } from "../resource-store";
import { localizeMount, useMountLocalizationContext } from "./localized-mount";
import { defaultMount } from "./mount";

//------------------------------------------------------------------------------
// Mount Store
//------------------------------------------------------------------------------

export const mountStore = createResourceStore("mount", {
  defaultFilters: { name: "", order_by: "name", order_dir: "asc" },
  defaultResource: defaultMount,
  displayName: { en: "Mounts", it: "Cavalcature" },
  filtersSchema: resourceFiltersSchema,
  localizeResource: localizeMount,
  orderOptions: resourceOrderOptions,
  translationFields: resourceTranslationFields,
  useLocalizationContext: useMountLocalizationContext,
});
