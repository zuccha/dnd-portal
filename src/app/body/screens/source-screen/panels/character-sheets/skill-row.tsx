import { Box, Circle, HStack, Icon, Text } from "@chakra-ui/react";
import { StarIcon } from "lucide-react";
import type { ComputedStatistic } from "~/models/character-sheets/contribution";
import type { Palette } from "~/utils/palette";
import StatisticValue from "./statistic-value";

//------------------------------------------------------------------------------
// Skill Row Props
//------------------------------------------------------------------------------

type SkillRowProps = {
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
  abbreviation,
  label,
  palette,
  proficiency,
  statistic,
  statisticLabel,
}: SkillRowProps) {
  const accent = { base: palette[800], _dark: palette[100] };
  const trained = (proficiency ?? 0) >= 1;
  const half = proficiency === 0.5;

  return (
    <HStack breakInside="avoid" fontSize="xs" gap={0.5} minH={4.5} minW={0}>
      <Circle
        aria-hidden
        bg={trained ? accent : "transparent"}
        borderColor={trained || half ? accent : "fg.muted"}
        borderWidth="thin"
        flexShrink={0}
        me={0.5}
        overflow="hidden"
        size={2.5}
      >
        {half && <Box bg={accent} h="full" me="auto" w="1/2" />}
        {proficiency === 2 && (
          <Icon as={StarIcon} boxSize={2} color="bg.panel" fill="currentColor" />
        )}
      </Circle>
      {statistic && (
        <Text flexShrink={0} fontWeight="semibold" me={3} textAlign="right" w={6}>
          <StatisticValue label={statisticLabel ?? label} signed statistic={statistic} />
        </Text>
      )}
      <Text color={trained ? "fg" : "fg.muted"} minW={0} overflowWrap="anywhere">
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
