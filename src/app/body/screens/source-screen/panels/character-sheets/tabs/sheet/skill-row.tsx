import { Box, chakra, Circle, HStack, Icon, Text } from "@chakra-ui/react";
import { StarIcon } from "lucide-react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { CharacterStatistic } from "~/models/character-sheets/character-sheet";
import type { ComputedStatistic } from "~/models/character-sheets/contribution";
import type { Palette } from "~/utils/palette";
import StatisticValue from "../../components/statistic-value";
import type { StatisticControls } from "../../components/statistic-value";

//------------------------------------------------------------------------------
// Skill Row Props
//------------------------------------------------------------------------------

type SkillRowProps = {
  editor?: StatisticControls;
  proficiencyTarget?: CharacterStatistic;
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
  const accent = { base: palette[800], _dark: palette[100] };
  const trained = (proficiency ?? 0) >= 1;
  const half = proficiency === 0.5;

  const marker = (
    <Circle
      as="span"
      aria-hidden
      bg={trained ? accent : "transparent"}
      borderColor={trained || half ? accent : "fg.muted"}
      borderWidth="thin"
      me={statistic ? undefined : 1}
      overflow="hidden"
      size={2.5}
    >
      {half && <Box as="span" bg={accent} h="full" me="auto" w="1/2" />}
      {proficiency === 2 && <Icon as={StarIcon} boxSize={2} color="bg.panel" fill="currentColor" />}
    </Circle>
  );
  return (
    <HStack breakInside="avoid" fontSize="xs" gap={0.5}>
      {editor && proficiencyTarget ? (
        <chakra.button
          type="button"
          cursor="pointer"
          focusVisibleRing="outside"
          display="inline-flex"
          aria-label={`${t("proficiency")}: ${statisticLabel ?? label}`}
          onClick={() => editor.open(proficiencyTarget)}
        >
          {marker}
        </chakra.button>
      ) : (
        marker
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
