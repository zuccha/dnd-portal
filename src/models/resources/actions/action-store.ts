import { resourceTranslationFields } from "../resource";
import { resourceFiltersSchema, resourceOrderOptions } from "../resource-filters";
import { createResourceStore } from "../resource-store";
import { defaultAction } from "./action";
import { localizeAction, useActionLocalizationContext } from "./localized-action";

//------------------------------------------------------------------------------
// Action Store
//------------------------------------------------------------------------------

export const actionStore = createResourceStore("action", {
  defaultFilters: { name: "", order_by: "name", order_dir: "asc" },
  defaultResource: defaultAction,
  displayName: { en: "Actions", it: "Azioni" },
  filtersSchema: resourceFiltersSchema,
  localizeResource: localizeAction,
  orderOptions: resourceOrderOptions,
  translationFields: [...resourceTranslationFields, "description"],
  useLocalizationContext: useActionLocalizationContext,
});
