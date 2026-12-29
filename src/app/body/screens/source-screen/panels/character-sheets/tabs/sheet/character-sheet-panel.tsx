import { Grid, HStack, VStack } from "@chakra-ui/react";
import type { I18nString } from "~/i18n/i18n-string";
import type { CharacterSheet } from "~/models/character-sheets/character-sheet";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import type { Palette } from "~/utils/palette";
import ActivatableBenefitsBox from "./activatable-benefits-box";
import ArmorClassBox from "./armor-class-box";
import CharacterAbilities from "./character-abilities";
import ConditionsBox from "./conditions-box";
import DamageDefensesBox from "./damage-defenses-box";
import DeathSaveButtons from "./death-save-buttons";
import HitDicePopover from "./hit-dice-popover";
import HitPointsBox from "./hit-points-box";
import InitiativeBox from "./initiative-box";
import PassiveSkillsBox from "./passive-skills-box";
import ProficienciesBox from "./proficiencies-box";
import ProficiencyBonusBox from "./proficiency-bonus-box";
import SensesBox from "./senses-box";
import SizeBox from "./size-box";
import SkillProficiencyLegend from "./skill-proficiency-legend";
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
  const circumstances: Record<
    "condition_defenses" | "damage_defenses",
    Record<string, I18nString | undefined>
  > = { condition_defenses: {}, damage_defenses: {} };
  for (const { origin, status, target, value } of computed.defense_contributions) {
    if (status === "applied")
      circumstances[target][value] = "circumstance" in origin ? origin.circumstance : undefined;
  }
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
        <SkillProficiencyLegend palette={palette} />
        <ProficienciesBox palette={palette} proficiencies={computed.proficiencies} />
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
            deathSaves={
              <DeathSaveButtons
                deathSaves={character.death_saves}
                onChange={(death_saves) => onChange((current) => ({ ...current, death_saves }))}
                palette={palette}
              />
            }
            hitDice={
              <HitDicePopover
                levels={character.levels}
                onChange={(levels) => onChange((current) => ({ ...current, levels }))}
                palette={palette}
              />
            }
            hitPoints={character.hit_points}
            maximum={computed.hit_points.maximum}
            onChange={(hit_points) => onChange((current) => ({ ...current, hit_points }))}
            palette={palette}
          />
        </HStack>
        <HStack align="center" columnGap={4} justify="space-between" rowGap={1} wrap="wrap">
          <ConditionsBox
            circumstances={circumstances.condition_defenses}
            active={character.conditions}
            defenses={computed.condition_defenses}
            onChange={(conditions) => onChange((current) => ({ ...current, conditions }))}
            palette={palette}
          />
          <DamageDefensesBox
            circumstances={circumstances.damage_defenses}
            defenses={computed.damage_defenses}
          />
        </HStack>
        <ActivatableBenefitsBox
          activatableBenefits={computed.activatable_benefits}
          onChange={onChange}
          palette={palette}
        />
      </VStack>
    </Grid>
  );
}
