import { Box, Button, HStack, VStack } from "@chakra-ui/react";
import { useMemo } from "react";
import { computeCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import { palettes } from "~/utils/palette";
import CharacterHeader from "./character-header";
import CharacterSheetPanel from "./character-sheet-panel";
import CharacterTabs from "./character-tabs";
import { previewCharacter, usePreviewCharacter } from "./preview-character";

//------------------------------------------------------------------------------
// Character Sheets Route
//------------------------------------------------------------------------------

export default function CharacterSheetsRoute() {
  const palette = palettes.rose;
  const [character, setCharacter] = usePreviewCharacter();
  const computed = useMemo(() => computeCharacterSheet(character), [character]);

  return (
    <Box bg="bg.muted" h="full" overflowY="auto">
      <VStack align="stretch" maxW="7xl" mx="auto" p={{ base: 3, md: 6 }} w="full">
        <HStack justify="flex-end">
          <Box bgColor="bg.panel" rounded="sm">
            <Button onClick={() => setCharacter(previewCharacter)} size="xs" variant="outline">
              Reset
            </Button>
          </Box>
        </HStack>
        <CharacterHeader character={character} computed={computed} palette={palette} />
        <CharacterTabs
          palette={palette}
          panels={{
            sheet: (
              <CharacterSheetPanel
                character={character}
                computed={computed}
                onChange={(update) => setCharacter(update)}
                palette={palette}
              />
            ),
          }}
        />
      </VStack>
    </Box>
  );
}
