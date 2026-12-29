import { chakra, Icon } from "@chakra-ui/react";
import { TriangleIcon } from "lucide-react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { ComputedStatistic } from "~/models/character-sheets/contribution";
import Tooltip from "~/ui/tooltip";
import { formatSigned } from "~/utils/number";

//------------------------------------------------------------------------------
// Statistic Value Props
//------------------------------------------------------------------------------

type StatisticValueProps = {
  format?: (value: number) => string;
  label: string;
  signed?: boolean;
  statistic: ComputedStatistic;
};

//------------------------------------------------------------------------------
// Statistic Value
//------------------------------------------------------------------------------

export default function StatisticValue({ format, label, signed, statistic }: StatisticValueProps) {
  const { lang, ti } = useI18nLangContext(i18nContext);
  const { advantage, dice, value } = statistic;
  const formatValue = format ?? (signed ? formatSigned : String);
  const number = value === undefined ? "—" : formatValue(value);
  const result = dice ? `${number} ${dice}` : number;

  const circumstances = new Set<string>();
  for (const { origin, status } of statistic.contributions) {
    if (status !== "applied" || !("circumstance" in origin)) continue;
    const text = origin.circumstance?.[lang];
    if (text) circumstances.add(text);
  }
  const summary = [advantage ? ti(advantage, result) : result, ...circumstances].join(" · ");

  return (
    <Tooltip
      content={summary}
      disabled={!advantage && !dice && !circumstances.size}
      positioning={{ placement: "top" }}
      showArrow
    >
      <chakra.button
        alignItems="center"
        aria-label={`${label}: ${summary}`}
        cursor="pointer"
        display="inline-flex"
        focusVisibleRing="outside"
        gap="0.16em"
        me={advantage ? "-0.83em" : undefined}
        whiteSpace="nowrap"
        textDecoration={dice || circumstances.size ? "underline dotted" : "none"}
        textUnderlineOffset="0.16em"
        type="button"
      >
        {number}
        {advantage && (
          <Icon
            as={TriangleIcon}
            boxSize="0.67em"
            color={advantage === "advantage" ? "fg.advantage" : "fg.disadvantage"}
            fill="currentColor"
            flexShrink={0}
            transform={advantage === "disadvantage" ? "rotate(180deg)" : undefined}
          />
        )}
      </chakra.button>
    </Tooltip>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  advantage: { en: "<1> with Advantage", it: "<1> con Vantaggio" },
  disadvantage: { en: "<1> with Disadvantage", it: "<1> con Svantaggio" },
};
