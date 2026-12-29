import { HStack, Text } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { CharacterStatistic } from "~/models/character-sheets/character-sheet";
import type { ComputedStatistic } from "~/models/character-sheets/contribution";
import type { ProficiencyTarget } from "~/models/character-sheets/quick-proficiency";
import type { Palette } from "~/utils/palette";
import StatisticValue from "../../components/statistic-value";
import ProficiencyMarker from "./proficiency-marker";
import ProficiencyPopover from "./proficiency-popover";
import type { StatisticControls } from "../../components/statistic-value";

//------------------------------------------------------------------------------
// Skill Row Props
//------------------------------------------------------------------------------

type SkillRowProps = {
  editor?: StatisticControls;
  proficiencyTarget?: ProficiencyTarget;
  target?: CharacterStatistic;
  abbreviation?: string;
  label: string;
  palette: Palette;
  proficiency: number | undefined;
  statistic?: ComputedStatistic;
  statisticLabel?: string;
};

//------------------------------------------------------------------------------
// Skill Row
//------------------------------------------------------------------------------

export default function SkillRow({
  editor,
  target,
  proficiencyTarget,
  abbreviation,
  label,
  palette,
  proficiency,
  statistic,
  statisticLabel,
}: SkillRowProps) {
  const { t } = useI18nLangContext(labels);
  const trained = (proficiency ?? 0) >= 1;
  return (
    <HStack breakInside="avoid" fontSize="xs" gap={statistic ? 0.5 : 1.5}>
      {editor && proficiencyTarget ? (
        <ProficiencyPopover
          editor={editor}
          target={proficiencyTarget}
          label={`${t("proficiency")}: ${statisticLabel ?? label}`}
          proficiency={proficiency}
        />
      ) : (
        <ProficiencyMarker palette={palette} proficiency={proficiency} />
      )}
      {statistic && editor && target && (
        <Text fontWeight="semibold" me={3} textAlign="right" w={6}>
          <StatisticValue
            editor={editor}
            target={target}
            label={statisticLabel ?? label}
            signed
            statistic={statistic}
          />
        </Text>
      )}
      <Text color={trained ? "fg" : "fg.muted"} overflowWrap="anywhere">
        {label}
      </Text>
      {abbreviation && (
        <Text color="fg.muted" fontSize="2xs" ms="auto" textTransform="uppercase">
          {abbreviation}
        </Text>
      )}
    </HStack>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = { proficiency: { en: "Proficiency", it: "Competenza" } };
