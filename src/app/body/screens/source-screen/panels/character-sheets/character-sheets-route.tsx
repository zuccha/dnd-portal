import { Box } from "@chakra-ui/react";
import { palettes } from "~/utils/palette";
import CharacterHeader from "./character-header";
import CharacterTabs from "./character-tabs";
import { previewCharacter, usePreviewCharacter } from "./preview-character";

//------------------------------------------------------------------------------
// Character Sheets Route
//------------------------------------------------------------------------------

export default function CharacterSheetsRoute() {
  const palette = palettes.rose;
  const [character, setCharacter] = usePreviewCharacter();

  return (
    <Box bg="bg.muted" h="full" overflowY="auto">
      <Box maxW="7xl" mx="auto" p={{ base: 3, md: 6 }} w="full">
        <CharacterTabs palette={palette} />
        <CharacterHeader
          character={character}
          onReset={() => setCharacter(previewCharacter)}
          palette={palette}
        />
      </Box>
    </Box>
  );
}
