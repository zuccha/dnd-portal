import { Grid, Switch, VStack, useToken } from "@chakra-ui/react";
import { z } from "zod";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import {
  creatureAbilities,
  useTranslateCreatureAbilityShort,
} from "~/models/types/creature-ability";
import { skillToAbility, useCreatureSkillOptions } from "~/models/types/creature-skill";
import { createLocalStore } from "~/store/local-store";
import type { Palette } from "~/utils/palette";
import FillerBox from "../../components/filler-box";
import SheetBox from "../../components/sheet-box";
import AbilityBox from "./ability-box";
import SkillRow from "./skill-row";
import type { StatisticControls } from "../../components/statistic-value";

//------------------------------------------------------------------------------
// Character Abilities Props
//------------------------------------------------------------------------------

type CharacterAbilitiesProps = {
  editor: StatisticControls;
  computed: ComputedCharacterSheet;
  palette: Palette;
};

//------------------------------------------------------------------------------
// Character Abilities
//------------------------------------------------------------------------------

export default function CharacterAbilities({ editor, computed, palette }: CharacterAbilitiesProps) {
  const { lang, t } = useI18nLangContext(i18nContext);
  const [grouped, setGrouped] = useGroupedSkills();
  const [columnWidth] = useToken("sizes", ["36"]);
  const abbreviation = useTranslateCreatureAbilityShort(lang);
  const skills = useCreatureSkillOptions().map(({ label, value }) => {
    const ability = skillToAbility[value];
    const skill = computed.skills[value];
    const row = (
      <SkillRow
        editor={editor}
        target={`skills.${value}.modifier`}
        proficiencyTarget={`skills.${value}.proficiency`}
        key={value}
        abbreviation={grouped ? undefined : abbreviation(ability)}
        label={label}
        palette={palette}
        proficiency={skill.proficiency.value}
        statistic={skill.modifier}
      />
    );
    return { ability, row };
  });

  const boxes = creatureAbilities.map((ability) => {
    const rows = grouped
      ? skills.filter((skill) => skill.ability === ability).map(({ row }) => row)
      : [];
    return (
      <AbilityBox
        editor={editor}
        key={ability}
        ability={ability}
        palette={palette}
        stats={computed.abilities[ability]}
      >
        {rows.length > 0 ? rows : null}
      </AbilityBox>
    );
  });
  return (
    <>
      <Switch.Root
        alignSelf="flex-end"
        checked={grouped}
        onCheckedChange={({ checked }) => setGrouped(checked)}
        size="sm"
      >
        <Switch.HiddenInput />
        <Switch.Label color="fg.muted" fontWeight="normal">
          {t("grouped")}
        </Switch.Label>
        <Switch.Control _checked={{ bg: { base: palette[800], _dark: palette[100] } }} />
      </Switch.Root>
      {grouped ? (
        <Grid gap={2} templateColumns={`repeat(auto-fit, minmax(min(100%, ${columnWidth}), 1fr))`}>
          {[boxes.slice(0, 3), boxes.slice(3)].map((column) => (
            <VStack key={column[0]?.key} align="stretch" gap={0}>
              <VStack align="stretch" gap={2}>
                {column}
              </VStack>
              <FillerBox />
            </VStack>
          ))}
        </Grid>
      ) : (
        <>
          <Grid
            autoFlow="column"
            gap={2}
            templateColumns="repeat(2, minmax(0, 1fr))"
            templateRows="repeat(3, auto)"
          >
            {boxes}
          </Grid>
          <SheetBox title={t("skills")}>
            <Grid
              columnGap={4}
              px={2.5}
              py={2}
              rowGap={1}
              templateColumns={`repeat(auto-fit, minmax(min(100%, ${columnWidth}), 1fr))`}
            >
              {skills.map(({ row }) => row)}
            </Grid>
          </SheetBox>
        </>
      )}
    </>
  );
}

//------------------------------------------------------------------------------
// Skill Layout Preference
//------------------------------------------------------------------------------

const { use: useGroupedSkills } = createLocalStore(
  "character-sheets.grouped-skills",
  false,
  z.boolean().parse,
);

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  grouped: { en: "Group skills by ability", it: "Abilità raggruppate per caratteristica" },
  skills: { en: "Skills", it: "Abilità" },
};
