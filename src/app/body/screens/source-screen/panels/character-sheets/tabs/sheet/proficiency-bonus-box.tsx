import { Center } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { ComputedStatistic } from "~/models/character-sheets/contribution";
import { formatSigned } from "~/utils/number";
import SheetBox from "../../components/sheet-box";
import StatisticMenu from "../../components/statistic-menu";
import StatisticValue from "../../components/statistic-value";
import type { StatisticControls } from "../../components/statistic-value";

//------------------------------------------------------------------------------
// Proficiency Bonus Box Props
//------------------------------------------------------------------------------

type ProficiencyBonusBoxProps = {
  editor: StatisticControls;
  proficiencyBonus: ComputedStatistic;
};

//------------------------------------------------------------------------------
// Proficiency Bonus Box
//------------------------------------------------------------------------------

export default function ProficiencyBonusBox({
  editor,
  proficiencyBonus,
}: ProficiencyBonusBoxProps) {
  const { t } = useI18nLangContext(i18nContext);

  return (
    <SheetBox
      actions={
        <StatisticMenu
          editor={editor}
          format={formatSigned}
          items={[
            {
              label: t("proficiency_bonus"),
              statistic: proficiencyBonus,
              target: "proficiency_bonus",
            },
          ]}
          title={t("proficiency_bonus")}
        />
      }
      title={t("proficiency_bonus")}
    >
      <Center flex={1} fontSize="3xl" fontWeight="semibold" p={3} textAlign="center">
        <StatisticValue
          editor={editor}
          target={`proficiency_bonus`}
          label={t("proficiency_bonus")}
          signed
          statistic={proficiencyBonus}
        />
      </Center>
    </SheetBox>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  proficiency_bonus: { en: "Proficiency Bonus", it: "Bonus di Competenza" },
};
