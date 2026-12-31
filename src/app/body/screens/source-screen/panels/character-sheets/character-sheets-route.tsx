import { Box, VStack } from "@chakra-ui/react";
import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router";
import { useActiveSourceCatalogue, useActiveSourceRelations } from "~/models/catalogue/catalogue";
import { computeCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import {
  quickProficiencyId,
  setQuickProficiency,
} from "~/models/character-sheets/quick-proficiency";
import { creatureConditionStore } from "~/models/resources/creature-conditions/creature-condition-store";
import { damageTypeStore } from "~/models/resources/damage-types/damage-type-store";
import { palettes } from "~/utils/palette";
import CharacterHeader from "./character-header";
import CharacterTabs from "./character-tabs";
import StatisticEditor from "./components/statistic-editor";
import { previewKeySchema, usePreviewCharacter, useSelectedPreview } from "./preview-character";
import PreviewControls from "./preview-controls";
import CharacterCapabilitiesPanel from "./tabs/capabilities/character-capabilities-panel";
import CharacterInventoryPanel from "./tabs/inventory/character-inventory-panel";
import CharacterOriginsPanel from "./tabs/origins/character-origins-panel";
import CharacterSheetPanel from "./tabs/sheet/character-sheet-panel";
import type { EditableStatistic, StatisticControls } from "./components/statistic-value";

//------------------------------------------------------------------------------
// Character Sheets Route
//------------------------------------------------------------------------------

export default function CharacterSheetsRoute() {
  const palette = palettes.rose;
  const { sheetId } = useParams();
  const [lastSelected, setSelected] = useSelectedPreview();
  const selected = previewKeySchema.safeParse(sheetId).data ?? lastSelected;
  useEffect(() => {
    if (selected !== lastSelected) setSelected(selected);
  }, [lastSelected, selected, setSelected]);
  const [character, setCharacter] = usePreviewCharacter(selected);
  const [editing, setEditing] = useState<EditableStatistic>();
  const editor: StatisticControls = {
    hasQuickProficiency: (target) => {
      const id = quickProficiencyId(target);
      return character.custom.some((entry) => entry.id === id);
    },
    open: setEditing,
    palette,
    setProficiency: (target, level) =>
      setCharacter((current) => ({
        ...current,
        custom: setQuickProficiency(current.custom, target, level),
      })),
  };
  const catalogue = useActiveSourceCatalogue();
  const spellLists = useActiveSourceRelations("character_classes_and_spells");
  const conditions = useConditionIds();
  const damages = useDamageTypeIds();
  const sheetCatalogue = useMemo(
    () => ({
      ...catalogue,
      character_classes_and_spells: spellLists,
      defense_ids: { condition_defenses: conditions, damage_defenses: damages },
    }),
    [catalogue, conditions, damages, spellLists],
  );
  const computed = useMemo(
    () => computeCharacterSheet(character, sheetCatalogue),
    [character, sheetCatalogue],
  );

  return (
    <Box bg="bg.muted" h="full" overflowY="auto">
      <VStack align="stretch" lineHeight={1.1} maxW="7xl" mx="auto" p={{ base: 3, md: 6 }} w="full">
        <PreviewControls
          illumination={character.illumination}
          selected={selected}
          onChange={setCharacter}
        />
        <CharacterHeader character={character} computed={computed} palette={palette} />
        <CharacterTabs
          issues={computed.choice_issues}
          palette={palette}
          panels={{
            capabilities: (
              <CharacterCapabilitiesPanel
                palette={palette}
                catalogue={sheetCatalogue}
                character={character}
                key={selected}
                computed={computed}
                onChange={(update) => setCharacter(update)}
              />
            ),
            inventory: (
              <CharacterInventoryPanel
                attunement={computed.attunement}
                catalogue={sheetCatalogue}
                character={character}
                key={selected}
                capacities={computed.equipment_capacity}
                editor={editor}
                inventory={computed.inventory}
                palette={palette}
                onChange={setCharacter}
              />
            ),
            origins: (
              <CharacterOriginsPanel
                key={selected}
                catalogue={sheetCatalogue}
                editor={editor}
                onChange={(update) => setCharacter(update)}
                palette={palette}
                character={character}
                computed={computed}
              />
            ),
            sheet: (
              <CharacterSheetPanel
                editor={editor}
                key={selected}
                character={character}
                computed={computed}
                onChange={(update) => setCharacter(update)}
                palette={palette}
              />
            ),
          }}
        />
        {editing && (
          <StatisticEditor
            key={selected}
            catalogue={sheetCatalogue}
            character={character}
            target={editing}
            onClose={() => setEditing(undefined)}
            onSave={(custom) => setCharacter((current) => ({ ...current, custom }))}
          />
        )}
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
