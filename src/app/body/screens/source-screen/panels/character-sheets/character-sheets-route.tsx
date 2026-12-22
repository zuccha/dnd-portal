import { Box } from "@chakra-ui/react";
import { palettes } from "~/utils/palette";
import CharacterHeader from "./character-header";
import { previewCharacter } from "./preview-character";

//------------------------------------------------------------------------------
// Character Sheets Route
//------------------------------------------------------------------------------

export default function CharacterSheetsRoute() {
  return (
    <Box bg="bg.muted" h="full" overflowY="auto">
      <Box maxW="7xl" mx="auto" p={{ base: 3, md: 6 }} w="full">
        <CharacterHeader character={previewCharacter} palette={palettes.rose} />
      </Box>
    </Box>
  );
}
