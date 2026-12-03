import { resourceTranslationFields } from "../resource";
import { resourceFiltersSchema, resourceOrderOptions } from "../resource-filters";
import { createResourceStore } from "../resource-store";
import { defaultActionOption } from "./action-option";
import {
  localizeActionOption,
  useActionOptionLocalizationContext,
} from "./localized-action-option";

//------------------------------------------------------------------------------
// Action Option Store
//------------------------------------------------------------------------------

export const actionOptionStore = createResourceStore("action_option", {
  defaultFilters: { name: "", order_by: "name", order_dir: "asc" },
  defaultResource: defaultActionOption,
  displayName: { en: "Action Options", it: "Opzioni d'Azione" },
  filtersSchema: resourceFiltersSchema,
  localizeResource: localizeActionOption,
  orderOptions: resourceOrderOptions,
  translationFields: [...resourceTranslationFields, "description"],
  useLocalizationContext: useActionOptionLocalizationContext,
});
