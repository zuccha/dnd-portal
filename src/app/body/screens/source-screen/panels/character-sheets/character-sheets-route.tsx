import { Box, VStack } from "@chakra-ui/react";
import { useMemo } from "react";
import { useActiveSourceCatalogue, useActiveSourceRelations } from "~/models/catalogue/catalogue";
import { computeCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import { creatureConditionStore } from "~/models/resources/creature-conditions/creature-condition-store";
import { damageTypeStore } from "~/models/resources/damage-types/damage-type-store";
import { palettes } from "~/utils/palette";
import CharacterHeader from "./character-header";
import CharacterTabs from "./character-tabs";
import { usePreviewCharacter, useSelectedPreview } from "./preview-character";
import PreviewControls from "./preview-controls";
import CharacterCapabilitiesPanel from "./tabs/capabilities/character-capabilities-panel";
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
  const spellLists = useActiveSourceRelations("character_classes_and_spells");
  const conditions = useConditionIds();
  const damages = useDamageTypeIds();
  const computed = useMemo(
    () =>
      computeCharacterSheet(character, {
        ...catalogue,
        character_classes_and_spells: spellLists,
        defense_ids: { condition_defenses: conditions, damage_defenses: damages },
      }),
    [character, catalogue, conditions, damages, spellLists],
  );

  return (
    <Box bg="bg.muted" h="full" overflowY="auto">
      <VStack align="stretch" lineHeight={1.1} maxW="7xl" mx="auto" p={{ base: 3, md: 6 }} w="full">
        <PreviewControls
          illumination={character.illumination}
          selected={selected}
          onSelect={setSelected}
          onChange={setCharacter}
        />
        <CharacterHeader character={character} computed={computed} palette={palette} />
        <CharacterTabs
          palette={palette}
          panels={{
            capabilities: (
              <CharacterCapabilitiesPanel
                palette={palette}
                catalogue={catalogue}
                key={selected}
                computed={computed}
                onChange={(update) => setCharacter(update)}
              />
            ),
            origins: (
              <CharacterOriginsPanel
                onChange={(update) => setCharacter(update)}
                palette={palette}
                character={character}
                computed={computed}
              />
            ),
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

//------------------------------------------------------------------------------
// Defense Options
//------------------------------------------------------------------------------

const { useReferenceResourceIds: useConditionIds } = creatureConditionStore;

//------------------------------------------------------------------------------
// Damage Type Options
//------------------------------------------------------------------------------

const { useReferenceResourceIds: useDamageTypeIds } = damageTypeStore;
