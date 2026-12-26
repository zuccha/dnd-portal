import { Text } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import SheetBox from "../../components/sheet-box";
import ProficiencyList from "./proficiency-list";

//------------------------------------------------------------------------------
// Language Proficiencies Box Props
//------------------------------------------------------------------------------

type LanguageProficienciesBoxProps = {
  proficiencies: ComputedCharacterSheet["proficiencies"];
};

//------------------------------------------------------------------------------
// Language Proficiencies Box
//------------------------------------------------------------------------------

export default function LanguageProficienciesBox({ proficiencies }: LanguageProficienciesBoxProps) {
  const { t } = useI18nLangContext(i18nContext);

  return (
    <SheetBox title={t("languages")}>
      <Text fontSize="sm" px={2.5} py={1.5} textAlign="center">
        <ProficiencyList entries={proficiencies.languages} />
      </Text>
    </SheetBox>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  languages: { en: "Languages", it: "Lingue" },
};
