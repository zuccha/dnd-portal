import { Grid, HStack, VStack } from "@chakra-ui/react";
import type { CharacterSheet } from "~/models/character-sheets/character-sheet";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import type { Palette } from "~/utils/palette";
import ArmorClassBox from "./armor-class-box";
import CharacterAbilities from "./character-abilities";
import ConditionsBox from "./conditions-box";
import DeathSavesBox from "./death-saves-box";
import HitDiceBox from "./hit-dice-box";
import HitPointsBox from "./hit-points-box";
import InitiativeBox from "./initiative-box";
import PassiveSkillsBox from "./passive-skills-box";
import ProficiencyBonusBox from "./proficiency-bonus-box";
import SensesBox from "./senses-box";
import SizeBox from "./size-box";
import SpeedBox from "./speed-box";

//------------------------------------------------------------------------------
// Character Sheet Panel Props
//------------------------------------------------------------------------------

type CharacterSheetPanelProps = {
  character: CharacterSheet;
  computed: ComputedCharacterSheet;
  onChange: (update: (current: CharacterSheet) => CharacterSheet) => void;
  palette: Palette;
};

//------------------------------------------------------------------------------
// Character Sheet Panel
//------------------------------------------------------------------------------

export default function CharacterSheetPanel({
  character,
  computed,
  onChange,
  palette,
}: CharacterSheetPanelProps) {
  return (
    <Grid
      alignItems="start"
      gap={4}
      templateColumns={{ base: "minmax(0, 1fr)", lg: "minmax(0, 1fr) minmax(0, 2fr)" }}
    >
      <VStack align="stretch" order={{ base: 1, lg: 0 }}>
        <ProficiencyBonusBox proficiencyBonus={computed.proficiency_bonus} />
        <CharacterAbilities computed={computed} palette={palette} />
        <PassiveSkillsBox enabledSkills={character.passive_skills} skills={computed.skills} />
      </VStack>
      <VStack align="stretch">
        <HStack align="stretch" wrap="wrap">
          <Grid flexBasis={32} flexGrow={1} minW={0}>
            <SizeBox size={computed.size} />
          </Grid>
          <Grid flexBasis={32} flexGrow={1} minW={0}>
            <InitiativeBox initiative={computed.initiative} />
          </Grid>
          <Grid flexBasis={32} flexGrow={1} minW={0}>
            <SpeedBox speed={computed.speed} />
          </Grid>
          <Grid flexBasis={32} flexGrow={1} minW={0}>
            <SensesBox senses={computed.senses} />
          </Grid>
        </HStack>
        <HStack align="stretch" wrap="wrap">
          <ArmorClassBox
            armorClass={computed.armor_class}
            onEquippedChange={(shield_equipped) =>
              onChange((current) => ({ ...current, shield_equipped }))
            }
            palette={palette}
            shieldEquipped={character.shield_equipped}
          />
          <HitPointsBox
            hitPoints={character.hit_points}
            maximum={computed.hit_points.maximum}
            onChange={(hit_points) => onChange((current) => ({ ...current, hit_points }))}
            palette={palette}
          />
        </HStack>
        <HStack align="stretch" wrap="wrap">
          <HitDiceBox
            levels={character.levels}
            onChange={(levels) => onChange((current) => ({ ...current, levels }))}
            palette={palette}
          />
          <DeathSavesBox
            deathSaves={character.death_saves}
            onChange={(death_saves) => onChange((current) => ({ ...current, death_saves }))}
            palette={palette}
          />
          <ConditionsBox
            active={character.condition_ids}
            exhaustionLevel={character.exhaustion_level}
            immune={character.condition_immunity_ids}
            onChange={(condition_ids, exhaustion_level) =>
              onChange((current) => ({ ...current, condition_ids, exhaustion_level }))
            }
            palette={palette}
          />
        </HStack>
      </VStack>
    </Grid>
  );
}
