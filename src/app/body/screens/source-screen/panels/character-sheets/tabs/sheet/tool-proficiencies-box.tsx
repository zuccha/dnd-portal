import { Text } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import SheetBox from "../../components/sheet-box";
import ProficiencyList from "./proficiency-list";

//------------------------------------------------------------------------------
// Tool Proficiencies Box Props
//------------------------------------------------------------------------------

type ToolProficienciesBoxProps = {
  proficiencies: ComputedCharacterSheet["proficiencies"];
};

//------------------------------------------------------------------------------
// Tool Proficiencies Box
//------------------------------------------------------------------------------

export default function ToolProficienciesBox({ proficiencies }: ToolProficienciesBoxProps) {
  const { t } = useI18nLangContext(i18nContext);

  return (
    <SheetBox title={t("tools")}>
      <Text fontSize="sm" px={2.5} py={1.5} textAlign="center">
        <ProficiencyList entries={proficiencies.tools} />
      </Text>
    </SheetBox>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  tools: { en: "Tools", it: "Strumenti" },
};
