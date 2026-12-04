import { resourceTranslationFields } from "../resource";
import { resourceFiltersSchema, resourceOrderOptions } from "../resource-filters";
import { createResourceStore } from "../resource-store";
import { defaultHazard } from "./hazard";
import { localizeHazard, useHazardLocalizationContext } from "./localized-hazard";

//------------------------------------------------------------------------------
// Hazard Store
//------------------------------------------------------------------------------

export const hazardStore = createResourceStore("hazard", {
  defaultFilters: { name: "", order_by: "name", order_dir: "asc" },
  defaultResource: defaultHazard,
  displayName: { en: "Hazards", it: "Pericoli" },
  filtersSchema: resourceFiltersSchema,
  localizeResource: localizeHazard,
  orderOptions: resourceOrderOptions,
  translationFields: [...resourceTranslationFields, "description"],
  useLocalizationContext: useHazardLocalizationContext,
});
