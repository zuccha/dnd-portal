import { chakra, Icon } from "@chakra-ui/react";
import { TriangleIcon } from "lucide-react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type {
  CharacterStatistic,
  TraitContribution,
  ProficiencyContribution,
} from "~/models/character-sheets/character-sheet";
import type {
  ComputedStatistic,
  StatisticContribution,
} from "~/models/character-sheets/contribution";
import type { SpeedExemption } from "~/models/character-sheets/contributions/speed";
import type {
  ProficiencyLevel,
  ProficiencyTarget,
} from "~/models/character-sheets/quick-proficiency";
import type { WeaponContext } from "~/models/character-sheets/target-filters";
import Tooltip from "~/ui/tooltip";
import { formatSigned } from "~/utils/number";
import type { Palette } from "~/utils/palette";
import { formatDamage } from "./format-damage";

//------------------------------------------------------------------------------
// Statistic Value Props
//------------------------------------------------------------------------------

type StatisticValueProps = {
  format?: (value: number) => string;
  label: string;
  editor: StatisticControls;
  target: CharacterStatistic;
  signed?: boolean;
  suffix?: string;
  statistic: ComputedStatistic & {
    virtual?: StatisticContribution[];
    weaponContext?: WeaponContext;
  };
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
  suffix,
}: StatisticValueProps) {
  const { lang, t, ti } = useI18nLangContext(i18nContext);
  const custom = statistic.contributions.some(
    ({ origin, status }) => origin.kind === "custom" && status !== "filtered",
  );
  const { advantage, dice, value } = statistic;
  const formatValue = format ?? (signed ? formatSigned : String);
  const damage = target.endsWith(".damage");
  const number = damage
    ? formatDamage(value, dice)
    : value === undefined
      ? "—"
      : formatValue(value);
  function describe(roll: Omit<ComputedStatistic, "contributions">) {
    if (damage) return formatDamage(roll.value, roll.dice);
    const base = roll.value === undefined ? "—" : formatValue(roll.value);
    const result = roll.dice ? `${base} ${roll.dice}` : base;
    return roll.advantage ? ti(roll.advantage, result) : result;
  }

  const circumstances = new Set<string>();
  const situations: string[] = [];
  for (const { circumstance, origin, preview, status } of statistic.contributions) {
    const text = circumstance?.[lang] || ("circumstance" in origin && origin.circumstance?.[lang]);
    if (preview) situations.push(`${describe(preview)} · ${text || t("situational")}`);
    if (status === "applied" && text) circumstances.add(text);
  }
  const annotated = (!damage && dice) || circumstances.size || situations.length;
  const details = advantage || annotated;
  const summary = [describe(statistic), ...circumstances].join(" · ");
  const lines = [...(details ? [summary] : []), ...situations, ...(custom ? [t("custom")] : [])];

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
        aria-label={`${label}: ${summary}${suffix ? ` ${suffix}` : ""}${custom ? ` · ${t("custom")}` : ""}`}
        color={custom ? { base: palette[800], _dark: palette[100] } : undefined}
        cursor="pointer"
        display="inline-flex"
        focusVisibleRing="outside"
        gap="0.16em"
        me={advantage ? "-0.83em" : undefined}
        whiteSpace={suffix ? "normal" : "nowrap"}
        textAlign="start"
        textDecoration={annotated ? "underline dotted" : "none"}
        textUnderlineOffset="0.16em"
        onClick={() => open(target, statistic.virtual, statistic.weaponContext)}
        type="button"
      >
        {suffix ? `${number} ${suffix}` : number}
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
  situational: { en: "Situational", it: "Situazionale" },
};

//------------------------------------------------------------------------------
// Statistic Controls
//------------------------------------------------------------------------------

export type StatisticControls = {
  hasQuickProficiency: (target: ProficiencyTarget) => boolean;
  setProficiency: (target: ProficiencyTarget, level: ProficiencyLevel | null) => void;
  open: (
    target: EditableStatistic,
    virtual?: StatisticContribution[],
    weaponContext?: WeaponContext,
  ) => void;
  palette: Palette;
};

//------------------------------------------------------------------------------
// Editable Statistic
//------------------------------------------------------------------------------

export type EditableStatistic =
  | "defenses"
  | CharacterStatistic
  | SpeedExemption["target"]
  | TraitContribution["target"]
  | Extract<ProficiencyContribution["target"], `proficiencies.${string}_ids`>;
