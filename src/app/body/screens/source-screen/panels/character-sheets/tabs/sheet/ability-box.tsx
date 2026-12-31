import { Box, Grid, Text, VStack } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import { type CreatureAbility, useTranslateCreatureAbility } from "~/models/types/creature-ability";
import type { Palette } from "~/utils/palette";
import SheetBox from "../../components/sheet-box";
import StatisticMenu from "../../components/statistic-menu";
import StatisticValue from "../../components/statistic-value";
import SkillRow from "./skill-row";
import type { StatisticControls } from "../../components/statistic-value";
import type { ReactNode } from "react";

//------------------------------------------------------------------------------
// Ability Box Props
//------------------------------------------------------------------------------

type AbilityBoxProps = {
  editor: StatisticControls;
  ability: CreatureAbility;
  children?: ReactNode;
  palette: Palette;
  stats: ComputedCharacterSheet["abilities"][CreatureAbility];
};

//------------------------------------------------------------------------------
// Ability Box
//------------------------------------------------------------------------------

export default function AbilityBox({ editor, ability, children, palette, stats }: AbilityBoxProps) {
  const { lang, t } = useI18nLangContext(i18nContext);
  const translateAbility = useTranslateCreatureAbility(lang);
  const { modifier, save, save_proficiency, score } = stats;

  return (
    <SheetBox
      actions={
        <StatisticMenu
          editor={editor}
          title={translateAbility(ability)}
          items={fields.map((field) => ({
            label: t(field),
            statistic: stats[field],
            target: `abilities.${ability}.${field}`,
          }))}
        />
      }
      title={translateAbility(ability)}
      breakInside="avoid"
    >
      <Grid
        alignItems="baseline"
        fontWeight="semibold"
        // gap={2.5}
        py={1.5}
        templateColumns="2fr auto 1fr"
      >
        <Text fontSize="3xl" textAlign="center">
          <StatisticValue
            editor={editor}
            target={`abilities.${ability}.modifier`}
            label={translateAbility(ability)}
            signed
            statistic={modifier}
          />
        </Text>
        <Box
          aria-hidden
          alignSelf="stretch"
          borderStartWidth="thin"
          mx={1.5}
          my={-1.5}
          transform="skewX(-17deg)"
        />
        <Text color="fg.muted" fontSize="xl" textAlign="center">
          <StatisticValue
            editor={editor}
            target={`abilities.${ability}.score`}
            label={translateAbility(ability)}
            statistic={score}
          />
        </Text>
      </Grid>
      <Box px={2.5} py={1.5}>
        <SkillRow
          editor={editor}
          target={`abilities.${ability}.save`}
          proficiencyTarget={`abilities.${ability}.save_proficiency`}
          label={t("save")}
          palette={palette}
          proficiency={save_proficiency.value}
          statistic={save}
          statisticLabel={`${t("save")}: ${translateAbility(ability)}`}
        />
      </Box>
      {children && (
        <VStack align="stretch" gap={1.5} px={2.5} py={1.5}>
          {children}
        </VStack>
      )}
    </SheetBox>
  );
}

//------------------------------------------------------------------------------
// Ability Fields
//------------------------------------------------------------------------------

const fields = ["score", "maximum", "modifier", "save", "save_proficiency"] as const;

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  maximum: { en: "Maximum score", it: "Punteggio massimo" },
  modifier: { en: "Modifier", it: "Modificatore" },
  save_proficiency: { en: "Saving throw proficiency", it: "Competenza TS" },
  score: { en: "Score", it: "Punteggio" },
  save: { en: "Saving Throw", it: "Tiro Salvezza" },
};
