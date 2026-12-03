import { resourceTranslationFields } from "../resource";
import { resourceFiltersSchema, resourceOrderOptions } from "../resource-filters";
import { createResourceStore } from "../resource-store";
import { defaultCreatureCondition } from "./creature-condition";
import {
  localizeCreatureCondition,
  useCreatureConditionLocalizationContext,
} from "./localized-creature-condition";

//------------------------------------------------------------------------------
// Creature Condition Store
//------------------------------------------------------------------------------

export const creatureConditionStore = createResourceStore("creature_condition", {
  defaultFilters: { name: "", order_by: "name", order_dir: "asc" },
  defaultResource: defaultCreatureCondition,
  displayName: { en: "Conditions", it: "Condizioni" },
  filtersSchema: resourceFiltersSchema,
  localizeResource: localizeCreatureCondition,
  orderOptions: resourceOrderOptions,
  translationFields: [...resourceTranslationFields, "description"],
  useLocalizationContext: useCreatureConditionLocalizationContext,
});
