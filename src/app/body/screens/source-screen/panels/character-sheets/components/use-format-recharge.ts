import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { useFormatSeconds } from "~/measures/time";
import type { Recharge } from "~/models/character-sheets/benefit";
import { benefitLabels } from "~/models/character-sheets/benefits/labels";

//------------------------------------------------------------------------------
// Use Format Recharge
//------------------------------------------------------------------------------

export function useFormatRecharge() {
  const { t } = useI18nLangContext(benefitLabels);
  const formatSeconds = useFormatSeconds();
  return (rules: Pick<Recharge, "event" | "interval">[]) =>
    rules
      .map(({ event, interval }) =>
        interval === undefined ? t(event) : formatSeconds(interval, "long"),
      )
      .join(", ");
}
