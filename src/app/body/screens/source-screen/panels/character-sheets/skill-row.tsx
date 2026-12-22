import { Box, Circle, HStack, Icon, Text } from "@chakra-ui/react";
import { StarIcon } from "lucide-react";
import { formatSigned } from "~/utils/number";
import type { Palette } from "~/utils/palette";

//------------------------------------------------------------------------------
// Skill Row Props
//------------------------------------------------------------------------------

type SkillRowProps = {
  abbreviation?: string;
  label: string;
  palette: Palette;
  proficiency: number | undefined;
  value?: number | null;
};

//------------------------------------------------------------------------------
// Skill Row
//------------------------------------------------------------------------------

export default function SkillRow({
  abbreviation,
  label,
  palette,
  proficiency,
  value,
}: SkillRowProps) {
  const accent = { base: palette[800], _dark: palette[100] };
  const trained = (proficiency ?? 0) >= 1;
  const half = proficiency === 0.5;

  return (
    <HStack breakInside="avoid" fontSize="xs" gap={0.5} lineHeight="moderate" minW={0}>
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
      {value !== undefined && (
        <Text flexShrink={0} fontWeight="semibold" me={1.5} textAlign="right" w={6}>
          {value === null ? "-" : formatSigned(value)}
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
