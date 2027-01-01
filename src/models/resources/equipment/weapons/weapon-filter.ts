import { useCallback } from "react";
import { z } from "zod";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { useTranslateWeaponProperty, weaponPropertySchema } from "../../../types/weapon-property";
import { useTranslateWeaponType, weaponTypeSchema } from "../../../types/weapon-type";
import type { Weapon } from "./weapon";

//------------------------------------------------------------------------------
// Weapon Filter
//------------------------------------------------------------------------------

export const weaponFilterSchema = z.object({
  category: weaponTypeSchema.optional(),
  properties_any: z.array(weaponPropertySchema).min(1),
});

export type WeaponFilter = z.infer<typeof weaponFilterSchema>;

//------------------------------------------------------------------------------
// Match Weapon Filter
//------------------------------------------------------------------------------

export function matchesWeaponFilter(
  weapon: Pick<Weapon, "properties" | "type">,
  filter: WeaponFilter,
) {
  return (
    (!filter.category || weapon.type === filter.category) &&
    filter.properties_any.some((property) => weapon.properties.includes(property))
  );
}

//------------------------------------------------------------------------------
// Format Weapon Filter
//------------------------------------------------------------------------------

export function useFormatWeaponFilter() {
  const { lang, ti, t } = useI18nLangContext(labels);
  const category = useTranslateWeaponType(lang);
  const property = useTranslateWeaponProperty(lang);
  return useCallback(
    (filter: WeaponFilter) => {
      const name = filter.category ? category(filter.category) : t("weapon");
      const properties = new Intl.ListFormat(lang, { type: "disjunction" }).format(
        filter.properties_any.map(property),
      );
      return ti("filter", name, properties);
    },
    [category, lang, property, t, ti],
  );
}

//------------------------------------------------------------------------------
// Labels
//------------------------------------------------------------------------------

const labels = {
  filter: { en: "<1> with the <2> property", it: "<1> con la proprietà <2>" },
  weapon: { en: "Weapon", it: "Arma" },
};
