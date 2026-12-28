import { Box, Text } from "@chakra-ui/react";
import type { Palette } from "~/utils/palette";
import type { ReactNode } from "react";

//------------------------------------------------------------------------------
// Proficiency Section Props
//------------------------------------------------------------------------------

type ProficiencySectionProps = {
  children: ReactNode;
  palette: Palette;
  title: string;
};

//------------------------------------------------------------------------------
// Proficiency Section
//------------------------------------------------------------------------------

export default function ProficiencySection({ children, palette, title }: ProficiencySectionProps) {
  return (
    <Box as="section" bg="bg.panel" borderWidth="thin" textAlign="center">
      <Text
        as="h3"
        borderBottomWidth="thin"
        color={{ base: palette[800], _dark: palette[100] }}
        fontSize="xs"
        fontWeight="bold"
        py={2}
        textTransform="uppercase"
      >
        {title}
      </Text>
      {children}
    </Box>
  );
}
