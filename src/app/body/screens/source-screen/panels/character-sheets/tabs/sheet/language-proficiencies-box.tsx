import { Text } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import type { Palette } from "~/utils/palette";
import ProficiencyList from "./proficiency-list";
import ProficiencySection from "./proficiency-section";

//------------------------------------------------------------------------------
// Language Proficiencies Box Props
//------------------------------------------------------------------------------

type LanguageProficienciesBoxProps = {
  onEdit: () => void;
  palette: Palette;
  proficiencies: ComputedCharacterSheet["proficiencies"];
};

//------------------------------------------------------------------------------
// Language Proficiencies Box
//------------------------------------------------------------------------------

export default function LanguageProficienciesBox({
  onEdit,
  palette,
  proficiencies,
}: LanguageProficienciesBoxProps) {
  const { t } = useI18nLangContext(i18nContext);

  return (
    <ProficiencySection onEdit={onEdit} palette={palette} title={t("languages")}>
      <Text fontSize="sm" px={2.5} py={1.5} textAlign="center">
        <ProficiencyList entries={proficiencies.languages} />
      </Text>
    </ProficiencySection>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  languages: { en: "Languages", it: "Lingue" },
};
