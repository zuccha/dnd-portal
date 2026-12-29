import { Text } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import type { Palette } from "~/utils/palette";
import ProficiencyList from "./proficiency-list";
import ProficiencySection from "./proficiency-section";

//------------------------------------------------------------------------------
// Tool Proficiencies Box Props
//------------------------------------------------------------------------------

type ToolProficienciesBoxProps = {
  onEdit: () => void;
  palette: Palette;
  proficiencies: ComputedCharacterSheet["proficiencies"];
};

//------------------------------------------------------------------------------
// Tool Proficiencies Box
//------------------------------------------------------------------------------

export default function ToolProficienciesBox({
  onEdit,
  palette,
  proficiencies,
}: ToolProficienciesBoxProps) {
  const { t } = useI18nLangContext(i18nContext);

  return (
    <ProficiencySection onEdit={onEdit} palette={palette} title={t("tools")}>
      <Text fontSize="sm" px={2.5} py={1.5} textAlign="center">
        <ProficiencyList entries={proficiencies.tools} />
      </Text>
    </ProficiencySection>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  tools: { en: "Tools", it: "Strumenti" },
};
