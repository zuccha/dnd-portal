import { resourceTranslationFields } from "../resource";
import { resourceFiltersSchema, resourceOrderOptions } from "../resource-filters";
import { createResourceStore } from "../resource-store";
import {
  localizeWeaponMastery,
  useWeaponMasteryLocalizationContext,
} from "./localized-weapon-mastery";
import { defaultWeaponMastery } from "./weapon-mastery";

//------------------------------------------------------------------------------
// Weapon Mastery Store
//------------------------------------------------------------------------------

export const weaponMasteryStore = createResourceStore("weapon_mastery", {
  defaultFilters: { name: "", order_by: "name", order_dir: "asc" },
  defaultResource: defaultWeaponMastery,
  displayName: { en: "Weapon Masteries", it: "Padronanze d'Armi" },
  filtersSchema: resourceFiltersSchema,
  localizeResource: localizeWeaponMastery,
  orderOptions: resourceOrderOptions,
  translationFields: [...resourceTranslationFields, "description"],
  useLocalizationContext: useWeaponMasteryLocalizationContext,
});
