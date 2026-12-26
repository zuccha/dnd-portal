import { Box } from "@chakra-ui/react";

//------------------------------------------------------------------------------
// Filler Box
//------------------------------------------------------------------------------

export default function FillerBox() {
  return (
    <Box aria-hidden flex={1} overflow="hidden" position="relative">
      <Box
        bg="bg.panel"
        bgImage="repeating-linear-gradient(135deg, transparent 0 {spacing.2.5}, {colors.border} {spacing.2.5} calc({spacing.2.5} + {spacing.0.5} / 2))"
        borderWidth="thin"
        inset={0}
        position="absolute"
        rounded="md"
        top={2}
      />
    </Box>
  );
}
