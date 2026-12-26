import { Box, VStack } from "@chakra-ui/react";
import { useMemo } from "react";
import { useActiveSourceCatalogue } from "~/models/catalogue/catalogue";
import { computeCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import { palettes } from "~/utils/palette";
import CharacterHeader from "./character-header";
import CharacterTabs from "./character-tabs";
import { usePreviewCharacter, useSelectedPreview } from "./preview-character";
import PreviewControls from "./preview-controls";
import CharacterOriginsPanel from "./tabs/origins/character-origins-panel";
import CharacterSheetPanel from "./tabs/sheet/character-sheet-panel";

//------------------------------------------------------------------------------
// Character Sheets Route
//------------------------------------------------------------------------------

export default function CharacterSheetsRoute() {
  const palette = palettes.rose;
  const [selected, setSelected] = useSelectedPreview();
  const [character, setCharacter] = usePreviewCharacter(selected);
  const catalogue = useActiveSourceCatalogue();
  const computed = useMemo(
    () => computeCharacterSheet(character, catalogue),
    [character, catalogue],
  );

  return (
    <Box bg="bg.muted" h="full" overflowY="auto">
      <VStack align="stretch" lineHeight={1.1} maxW="7xl" mx="auto" p={{ base: 3, md: 6 }} w="full">
        <PreviewControls selected={selected} onSelect={setSelected} onReset={setCharacter} />
        <CharacterHeader character={character} computed={computed} palette={palette} />
        <CharacterTabs
          palette={palette}
          panels={{
            origins: <CharacterOriginsPanel character={character} computed={computed} />,
            sheet: (
              <CharacterSheetPanel
                key={selected}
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
