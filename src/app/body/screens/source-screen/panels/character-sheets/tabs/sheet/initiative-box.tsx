import { Center } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { ComputedStatistic } from "~/models/character-sheets/contribution";
import SheetBox from "../../components/sheet-box";
import StatisticValue from "../../components/statistic-value";
import type { StatisticControls } from "../../components/statistic-value";

//------------------------------------------------------------------------------
// Initiative Box Props
//------------------------------------------------------------------------------

type InitiativeBoxProps = {
  editor: StatisticControls;
  initiative: ComputedStatistic;
};

//------------------------------------------------------------------------------
// Initiative Box
//------------------------------------------------------------------------------

export default function InitiativeBox({ editor, initiative }: InitiativeBoxProps) {
  const { t } = useI18nLangContext(i18nContext);

  return (
    <SheetBox title={t("initiative")}>
      <Center flex={1} fontSize="xl" fontWeight="semibold" p={3} textAlign="center">
        <StatisticValue
          editor={editor}
          target={`initiative`}
          label={t("initiative")}
          signed
          statistic={initiative}
        />
      </Center>
    </SheetBox>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  initiative: { en: "Initiative", it: "Iniziativa" },
};
