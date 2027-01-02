import { Grid, HStack, VStack } from "@chakra-ui/react";
import type { CharacterSheet } from "~/models/character-sheets/character-sheet";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import type { Palette } from "~/utils/palette";
import ActivatableBenefitsBox from "./activatable-benefits-box";
import AttacksBox from "./attacks-box";
import BardicInspirationBox from "./bardic-inspiration-box";
import CharacterAbilities from "./character-abilities";
import ConditionsBox from "./conditions-box";
import HealthBox from "./health-box";
import HeroicInspirationBox from "./heroic-inspiration-box";
import InitiativeBox from "./initiative-box";
import PassiveSkillsBox from "./passive-skills-box";
import ProficienciesBox from "./proficiencies-box";
import ProficiencyBonusBox from "./proficiency-bonus-box";
import SensesBox from "./senses-box";
import SizeBox from "./size-box";
import SkillProficiencyLegend from "./skill-proficiency-legend";
import SpeedBox from "./speed-box";
import type { StatisticControls } from "../../components/statistic-value";

//------------------------------------------------------------------------------
// Character Sheet Panel Props
//------------------------------------------------------------------------------

type CharacterSheetPanelProps = {
  editor: StatisticControls;
  character: CharacterSheet;
  computed: ComputedCharacterSheet;
  onChange: (update: (current: CharacterSheet) => CharacterSheet) => void;
  palette: Palette;
};

//------------------------------------------------------------------------------
// Character Sheet Panel
//------------------------------------------------------------------------------

export default function CharacterSheetPanel({
  editor,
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
        <Grid gap={2} templateColumns="1fr 2fr 1fr" alignItems="center">
          <HeroicInspirationBox
            heroic={character.inspiration.heroic}
            palette={palette}
            onChange={(heroic) =>
              onChange((sheet) => ({ ...sheet, inspiration: { ...sheet.inspiration, heroic } }))
            }
          />
          <ProficiencyBonusBox editor={editor} proficiencyBonus={computed.proficiency_bonus} />
          <BardicInspirationBox
            bardic={character.inspiration.bardic}
            palette={palette}
            onChange={(bardic) =>
              onChange((sheet) => ({ ...sheet, inspiration: { ...sheet.inspiration, bardic } }))
            }
          />
        </Grid>
        <CharacterAbilities editor={editor} computed={computed} palette={palette} />
        <PassiveSkillsBox
          onChange={(passive_skills) => onChange((current) => ({ ...current, passive_skills }))}
          editor={editor}
          enabledSkills={character.passive_skills}
          skills={computed.skills}
        />
        <SkillProficiencyLegend palette={palette} />
        <ProficienciesBox
          editor={editor}
          palette={palette}
          proficiencies={computed.proficiencies}
        />
      </VStack>
      <VStack align="stretch">
        <HStack align="stretch" wrap="wrap">
          <Grid flexBasis={32} flexGrow={1} minW={0}>
            <SizeBox editor={editor} computed={computed} />
          </Grid>
          <Grid flexBasis={32} flexGrow={1} minW={0}>
            <InitiativeBox editor={editor} initiative={computed.initiative} />
          </Grid>
          <Grid flexBasis={32} flexGrow={1} minW={0}>
            <SpeedBox editor={editor} speed={computed.speed} />
          </Grid>
          <Grid flexBasis={32} flexGrow={1} minW={0}>
            <SensesBox editor={editor} senses={computed.senses} />
          </Grid>
        </HStack>
        <HealthBox
          character={character}
          computed={computed}
          editor={editor}
          onChange={onChange}
          palette={palette}
        />
        <ConditionsBox
          sources={computed.defense_sources.condition_defenses}
          active={character.conditions}
          defenses={computed.condition_defenses}
          onChange={(conditions) => onChange((current) => ({ ...current, conditions }))}
          palette={palette}
        />

        <AttacksBox computed={computed} editor={editor} onChange={onChange} />
        <ActivatableBenefitsBox
          spells={computed.spells}
          inventory={character.inventory}
          activatableBenefits={computed.activatable_benefits}
          onChange={onChange}
          palette={palette}
        />
      </VStack>
    </Grid>
  );
}
