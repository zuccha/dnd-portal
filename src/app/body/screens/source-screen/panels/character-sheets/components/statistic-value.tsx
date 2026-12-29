import { chakra, Icon } from "@chakra-ui/react";
import { TriangleIcon } from "lucide-react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type {
  CharacterStatistic,
  TraitContribution,
  ProficiencyContribution,
} from "~/models/character-sheets/character-sheet";
import type { ComputedStatistic } from "~/models/character-sheets/contribution";
import type {
  ProficiencyLevel,
  ProficiencyTarget,
} from "~/models/character-sheets/quick-proficiency";
import Tooltip from "~/ui/tooltip";
import { formatSigned } from "~/utils/number";
import type { Palette } from "~/utils/palette";

//------------------------------------------------------------------------------
// Statistic Value Props
//------------------------------------------------------------------------------

type StatisticValueProps = {
  format?: (value: number) => string;
  label: string;
  editor: StatisticControls;
  target: CharacterStatistic;
  signed?: boolean;
  statistic: ComputedStatistic;
};

//------------------------------------------------------------------------------
// Statistic Value
//------------------------------------------------------------------------------

export default function StatisticValue({
  format,
  label,
  editor: { open, palette },
  target,
  signed,
  statistic,
}: StatisticValueProps) {
  const { lang, t, ti } = useI18nLangContext(i18nContext);
  const custom = statistic.contributions.some(({ origin }) => origin.kind === "custom");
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
  const details = advantage || dice || circumstances.size;
  const summary = [advantage ? ti(advantage, result) : result, ...circumstances].join(" · ");
  const lines = [...(details ? [summary] : []), ...(custom ? [t("custom")] : [])];

  return (
    <Tooltip
      content={lines.join("\n")}
      contentProps={{ whiteSpace: "pre-line" }}
      disabled={!details && !custom}
      positioning={{ placement: "top" }}
      showArrow
    >
      <chakra.button
        alignItems="center"
        aria-label={`${label}: ${summary}${custom ? ` · ${t("custom")}` : ""}`}
        color={custom ? { base: palette[800], _dark: palette[100] } : undefined}
        cursor="pointer"
        display="inline-flex"
        focusVisibleRing="outside"
        gap="0.16em"
        me={advantage ? "-0.83em" : undefined}
        whiteSpace="nowrap"
        textDecoration={dice || circumstances.size ? "underline dotted" : "none"}
        textUnderlineOffset="0.16em"
        onClick={() => open(target)}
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
  custom: { en: "Custom contributions", it: "Contributi personalizzati" },
  disadvantage: { en: "<1> with Disadvantage", it: "<1> con Svantaggio" },
};

//------------------------------------------------------------------------------
// Statistic Controls
//------------------------------------------------------------------------------

export type StatisticControls = {
  hasQuickProficiency: (target: ProficiencyTarget) => boolean;
  setProficiency: (target: ProficiencyTarget, level: ProficiencyLevel | null) => void;
  open: (target: EditableStatistic) => void;
  palette: Palette;
};

//------------------------------------------------------------------------------
// Editable Statistic
//------------------------------------------------------------------------------

export type EditableStatistic =
  | "defenses"
  | CharacterStatistic
  | TraitContribution["target"]
  | Extract<ProficiencyContribution["target"], `proficiencies.${string}_ids`>;
