import { resourceTranslationFields } from "../resource";
import { resourceFiltersSchema, resourceOrderOptions } from "../resource-filters";
import { createResourceStore } from "../resource-store";
import { defaultDamageType } from "./damage-type";
import { localizeDamageType, useDamageTypeLocalizationContext } from "./localized-damage-type";

//------------------------------------------------------------------------------
// Damage Type Store
//------------------------------------------------------------------------------

export const damageTypeStore = createResourceStore("damage_type", {
  defaultFilters: { name: "", order_by: "name", order_dir: "asc" },
  defaultResource: defaultDamageType,
  displayName: { en: "Damage Types", it: "Tipi di Danno" },
  filtersSchema: resourceFiltersSchema,
  localizeResource: localizeDamageType,
  orderOptions: resourceOrderOptions,
  translationFields: resourceTranslationFields,
  useLocalizationContext: useDamageTypeLocalizationContext,
});
