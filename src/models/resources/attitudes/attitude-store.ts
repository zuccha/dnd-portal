import { resourceTranslationFields } from "../resource";
import { resourceFiltersSchema, resourceOrderOptions } from "../resource-filters";
import { createResourceStore } from "../resource-store";
import { defaultAttitude } from "./attitude";
import { localizeAttitude, useAttitudeLocalizationContext } from "./localized-attitude";

//------------------------------------------------------------------------------
// Attitude Store
//------------------------------------------------------------------------------

export const attitudeStore = createResourceStore("attitude", {
  defaultFilters: { name: "", order_by: "name", order_dir: "asc" },
  defaultResource: defaultAttitude,
  displayName: { en: "Attitudes", it: "Atteggiamenti" },
  filtersSchema: resourceFiltersSchema,
  localizeResource: localizeAttitude,
  orderOptions: resourceOrderOptions,
  translationFields: [...resourceTranslationFields, "description"],
  useLocalizationContext: useAttitudeLocalizationContext,
});
