import { Box, Circle, Icon } from "@chakra-ui/react";
import { StarIcon } from "lucide-react";
import type { Palette } from "~/utils/palette";

//------------------------------------------------------------------------------
// Proficiency Marker Props
//------------------------------------------------------------------------------

type ProficiencyMarkerProps = { palette: Palette; proficiency: number | undefined };

//------------------------------------------------------------------------------
// Proficiency Marker
//------------------------------------------------------------------------------

export default function ProficiencyMarker({ palette, proficiency }: ProficiencyMarkerProps) {
  const accent = { base: palette[800], _dark: palette[100] };
  const trained = (proficiency ?? 0) >= 1;
  const half = proficiency === 0.5;

  return (
    <Circle
      as="span"
      aria-hidden
      bg={trained ? accent : "transparent"}
      borderColor={trained || half ? accent : "fg.muted"}
      borderWidth="thin"
      overflow="hidden"
      size={2.5}
    >
      {half && <Box as="span" bg={accent} h="full" me="auto" w="1/2" />}
      {proficiency === 2 && <Icon as={StarIcon} boxSize={2} color="bg.panel" fill="currentColor" />}
    </Circle>
  );
}
