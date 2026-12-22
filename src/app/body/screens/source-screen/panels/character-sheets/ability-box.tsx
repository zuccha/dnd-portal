import { Box, Grid, Text } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import { type CreatureAbility, useTranslateCreatureAbility } from "~/models/types/creature-ability";
import { formatSigned } from "~/utils/number";
import type { Palette } from "~/utils/palette";
import SheetBox from "./sheet-box";
import SkillRow from "./skill-row";
import type { ReactNode } from "react";

//------------------------------------------------------------------------------
// Ability Box Props
//------------------------------------------------------------------------------

type AbilityBoxProps = {
  ability: CreatureAbility;
  children?: ReactNode;
  palette: Palette;
  stats: ComputedCharacterSheet["abilities"][CreatureAbility];
};

//------------------------------------------------------------------------------
// Ability Box
//------------------------------------------------------------------------------

export default function AbilityBox({ ability, children, palette, stats }: AbilityBoxProps) {
  const { lang, t } = useI18nLangContext(i18nContext);
  const translateAbility = useTranslateCreatureAbility(lang);
  const { modifier, save, save_proficiency, score } = stats;

  return (
    <SheetBox title={translateAbility(ability)} breakInside="avoid">
      <Grid
        alignItems="baseline"
        fontWeight="semibold"
        gap={2.5}
        mt={-2}
        py={1.5}
        templateColumns="1fr auto 1fr"
      >
        <Text fontSize="3xl" lineHeight="shorter" textAlign="right">
          {modifier.value === undefined ? "-" : formatSigned(modifier.value)}
        </Text>
        <Box
          aria-hidden
          alignSelf="stretch"
          borderStartWidth="thin"
          mx={1.5}
          my={-1.5}
          transform="skewX(-17deg)"
        />
        <Text color="fg.muted" fontSize="xl" lineHeight="shorter">
          {score.value ?? "-"}
        </Text>
      </Grid>
      <Box borderTopWidth="thin" py={1}>
        <SkillRow
          label={t("save")}
          palette={palette}
          proficiency={save_proficiency.value}
          value={save.value ?? null}
        />
      </Box>
      {children && (
        <Box borderTopWidth="thin" pt={1}>
          {children}
        </Box>
      )}
    </SheetBox>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  save: { en: "Saving Throw", it: "Tiro Salvezza" },
};
