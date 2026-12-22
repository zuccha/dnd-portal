import { Text } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { ComputedStatistic } from "~/models/character-sheets/contribution";
import SheetBox from "./sheet-box";
import StatisticValue from "./statistic-value";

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

  return (
    <SheetBox title={t("proficiency_bonus")}>
      <Text fontSize="3xl" fontWeight="semibold" textAlign="center">
        <StatisticValue label={t("proficiency_bonus")} signed statistic={proficiencyBonus} />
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
