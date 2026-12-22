import { Box, Grid, HStack, Switch, VStack, useToken } from "@chakra-ui/react";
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
import AbilityBox from "./ability-box";
import FillerBox from "./filler-box";
import SheetBox from "./sheet-box";
import SkillRow from "./skill-row";

//------------------------------------------------------------------------------
// Character Abilities Props
//------------------------------------------------------------------------------

type CharacterAbilitiesProps = {
  computed: ComputedCharacterSheet;
  palette: Palette;
};

//------------------------------------------------------------------------------
// Character Abilities
//------------------------------------------------------------------------------

export default function CharacterAbilities({ computed, palette }: CharacterAbilitiesProps) {
  const { lang, t } = useI18nLangContext(i18nContext);
  const [grouped, setGrouped] = useGroupedSkills();
  const [columnWidth] = useToken("sizes", ["36"]);
  const [borderColor] = useToken("colors", ["border"]);
  const abbreviation = useTranslateCreatureAbilityShort(lang);
  const skills = useCreatureSkillOptions().map(({ label, value }) => {
    const ability = skillToAbility[value];
    const skill = computed.skills[value];
    const row = (
      <SkillRow
        key={value}
        abbreviation={grouped ? undefined : abbreviation(ability)}
        label={label}
        palette={palette}
        proficiency={skill.proficiency.value}
        value={skill.modifier.value ?? null}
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
            <Box
              columnCount={2}
              columnGap={4}
              columnWidth={columnWidth}
              columnRuleColor={borderColor}
              columnRuleStyle="solid"
              columnRuleWidth="thin"
            >
              {skills.map(({ row }) => row)}
            </Box>
          </SheetBox>
        </>
      )}
      <HStack columnGap={3.5} justify="center" rowGap={1} wrap="wrap">
        <SkillRow label={t("none")} palette={palette} proficiency={0} />
        <SkillRow label={t("half")} palette={palette} proficiency={0.5} />
        <SkillRow label={t("proficient")} palette={palette} proficiency={1} />
        <SkillRow label={t("expertise")} palette={palette} proficiency={2} />
      </HStack>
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
  expertise: { en: "Expertise", it: "Maestria" },
  grouped: { en: "Group skills by ability", it: "Abilità raggruppate per caratteristica" },
  half: { en: "Half Proficiency", it: "Mezza Competenza" },
  none: { en: "Not Proficient", it: "Non Competente" },
  proficient: { en: "Proficiency", it: "Competenza" },
  skills: { en: "Skills", it: "Abilità" },
};
