import { Text } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { ComputedStatistic } from "~/models/character-sheets/contribution";
import { formatSigned } from "~/utils/number";
import SheetBox from "./sheet-box";

//------------------------------------------------------------------------------
// Proficiency Bonus Box Props
//------------------------------------------------------------------------------

type ProficiencyBonusBoxProps = {
  proficiencyBonus: ComputedStatistic;
};

//------------------------------------------------------------------------------
// Proficiency Bonus Box
//------------------------------------------------------------------------------

export default function ProficiencyBonusBox({ proficiencyBonus }: ProficiencyBonusBoxProps) {
  const { t } = useI18nLangContext(i18nContext);
  const { value } = proficiencyBonus;

  return (
    <SheetBox title={t("proficiency_bonus")}>
      <Text fontSize="4xl" fontWeight="semibold" lineHeight="shorter" textAlign="center">
        {value === undefined ? "-" : formatSigned(value)}
      </Text>
    </SheetBox>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  proficiency_bonus: { en: "Proficiency Bonus", it: "Bonus di Competenza" },
};
