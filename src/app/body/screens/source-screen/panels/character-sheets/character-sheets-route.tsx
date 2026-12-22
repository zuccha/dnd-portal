import { Box, HStack } from "@chakra-ui/react";
import { useMemo } from "react";
import { computeCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import { palettes } from "~/utils/palette";
import ArmorClassBox from "./armor-class-box";
import CharacterHeader from "./character-header";
import CharacterTabs from "./character-tabs";
import HitPointsBox from "./hit-points-box";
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
      <Box maxW="7xl" mx="auto" p={{ base: 3, md: 6 }} w="full">
        <CharacterHeader
          character={character}
          computed={computed}
          onReset={() => setCharacter(previewCharacter)}
          palette={palette}
        />
        <CharacterTabs
          palette={palette}
          panels={{
            sheet: (
              <HStack align="stretch" gap={2} wrap="wrap">
                <ArmorClassBox
                  armorClass={computed.armor_class}
                  onEquippedChange={(shield_equipped) =>
                    setCharacter((current) => ({ ...current, shield_equipped }))
                  }
                  palette={palette}
                  shieldEquipped={character.shield_equipped}
                />
                <HitPointsBox
                  hitPoints={character.hit_points}
                  maximum={computed.hit_points.maximum.value}
                  onChange={(hit_points) => setCharacter((current) => ({ ...current, hit_points }))}
                  palette={palette}
                />
              </HStack>
            ),
          }}
        />
      </Box>
    </Box>
  );
}
