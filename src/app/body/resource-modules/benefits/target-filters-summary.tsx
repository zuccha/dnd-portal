import { Text } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { translate } from "~/i18n/i18n-string";
import { useActiveSourceCatalogue } from "~/models/catalogue/catalogue";
import type { TargetFilters, TargetFilter } from "~/models/character-sheets/target-filters";
import { useTranslateWeaponProperty } from "~/models/types/weapon-property";
import { useTranslateWeaponType } from "~/models/types/weapon-type";
import { targetFilterLabels } from "./target-filter-labels";

//------------------------------------------------------------------------------
// Target Filters Summary Props
//------------------------------------------------------------------------------

type TargetFiltersSummaryProps = { filters: TargetFilters };

//------------------------------------------------------------------------------
// Target Filters Summary
//------------------------------------------------------------------------------

export default function TargetFiltersSummary({ filters }: TargetFiltersSummaryProps) {
  const { lang, t } = useI18nLangContext(targetFilterLabels);
  const catalogue = useActiveSourceCatalogue();
  const category = useTranslateWeaponType(lang);
  const property = useTranslateWeaponProperty(lang);
  function describe(filter: TargetFilter) {
    if (filter.kind === "self") return t("self");
    const values =
      filter.kind === "weapon_category"
        ? filter.values.map(category)
        : filter.kind === "weapon_property"
          ? filter.values.map(property)
          : filter.kind === "grip" || filter.kind === "weapon_kind"
            ? [t(filter.value)]
            : filter.values.map((id) =>
                translate(catalogue[filter.kind].get(id)?.name ?? {}, lang, "—"),
              );
    return `${t(filter.kind)}: ${t(filter.operator).toLocaleLowerCase(lang)} ${values.join(", ")}`;
  }
  return (
    <Text fontSize="xs" color="fg.muted">
      {filters.map((group) => group.all.map(describe).join(` ${t("and")} `)).join(` ${t("or")} `)}
    </Text>
  );
}
