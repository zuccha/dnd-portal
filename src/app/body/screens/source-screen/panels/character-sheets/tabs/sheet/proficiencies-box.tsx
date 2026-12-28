import { Box, Text, VStack } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import type { Palette } from "~/utils/palette";
import ArmorProficienciesBox from "./armor-proficiencies-box";
import LanguageProficienciesBox from "./language-proficiencies-box";
import ToolProficienciesBox from "./tool-proficiencies-box";
import WeaponProficienciesBox from "./weapon-proficiencies-box";

//------------------------------------------------------------------------------
// Proficiencies Box Props
//------------------------------------------------------------------------------

type ProficienciesBoxProps = {
  palette: Palette;
  proficiencies: ComputedCharacterSheet["proficiencies"];
};

//------------------------------------------------------------------------------
// Proficiencies Box
//------------------------------------------------------------------------------

export default function ProficienciesBox({ palette, proficiencies }: ProficienciesBoxProps) {
  const { t } = useI18nLangContext(i18nContext);
  return (
    <VStack align="stretch" gap={0.5}>
      <Text
        as="h2"
        bg="bg.panel"
        borderWidth="thin"
        roundedTop="md"
        fontSize="xs"
        fontWeight="bold"
        h={8}
        alignContent="center"
        textAlign="center"
        textTransform="uppercase"
      >
        {t("proficiencies")}
      </Text>
      <ArmorProficienciesBox palette={palette} proficiencies={proficiencies} />
      <WeaponProficienciesBox palette={palette} proficiencies={proficiencies} />
      <ToolProficienciesBox palette={palette} proficiencies={proficiencies} />
      <LanguageProficienciesBox palette={palette} proficiencies={proficiencies} />
      <Box bg="bg.panel" borderWidth="thin" roundedBottom="md" h={8} />
    </VStack>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  proficiencies: { en: "Proficiencies", it: "Competenze" },
};
