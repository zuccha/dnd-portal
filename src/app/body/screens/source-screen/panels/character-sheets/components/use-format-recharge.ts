import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { useFormatSeconds, useTimeUnitOptions } from "~/measures/time";
import type { Recharge } from "~/models/character-sheets/benefit";
import { benefitLabels } from "~/models/character-sheets/benefits/labels";

//------------------------------------------------------------------------------
// Use Format Recharge
//------------------------------------------------------------------------------

export function useFormatRecharge() {
  const { t } = useI18nLangContext(benefitLabels);
  const formatSeconds = useFormatSeconds();
  const units = useTimeUnitOptions("long");
  return (rules: Pick<Recharge, "dice" | "event" | "interval" | "unit">[]) =>
    rules
      .map(({ dice, event, interval, unit }) => {
        if (interval !== undefined) return formatSeconds(interval, "long");
        if (dice && unit) {
          const label = units.find((option) => option.value === unit)?.label ?? unit;
          return `${dice} ${label.toLowerCase()}`;
        }
        return t(event);
      })
      .join(", ");
}
