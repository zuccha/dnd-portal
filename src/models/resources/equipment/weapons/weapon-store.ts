import { matchesBoolean, matchesInclusion, matchesInclusionList } from "../../resource-filtering";
import { createEquipmentStore, matchesEquipment } from "../equipment-store";
import { localizeWeapon, useWeaponLocalizationContext } from "./localized-weapon";
import { defaultWeapon, weaponTranslationFields } from "./weapon";
import { defaultWeaponFilters, weaponFiltersSchema, weaponOrderOptions } from "./weapon-filters";

//------------------------------------------------------------------------------
// Weapon Store
//------------------------------------------------------------------------------

export const weaponStore = createEquipmentStore("weapon", {
  defaultEquipment: defaultWeapon,
  defaultFilters: defaultWeaponFilters,
  displayName: { en: "Weapons", it: "Armi" },
  filtersSchema: weaponFiltersSchema,
  matchesEquipment: (weapon, filters) =>
    matchesEquipment(weapon, filters) &&
    matchesBoolean(weapon.is_melee, filters.is_melee) &&
    matchesBoolean(weapon.is_ranged, filters.is_ranged) &&
    matchesInclusion(weapon.mastery_id, filters.masteries) &&
    matchesInclusion(weapon.type, filters.types) &&
    matchesInclusionList(weapon.properties, filters.properties),
  orderOptions: weaponOrderOptions,
  translationFields: weaponTranslationFields,
  localizeEquipment: localizeWeapon,
  useEquipmentLocalizationContext: useWeaponLocalizationContext,
});
