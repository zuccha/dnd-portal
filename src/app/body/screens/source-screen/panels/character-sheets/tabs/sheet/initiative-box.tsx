import { Center } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { ComputedStatistic } from "~/models/character-sheets/contribution";
import { formatSigned } from "~/utils/number";
import SheetBox from "../../components/sheet-box";
import StatisticMenu from "../../components/statistic-menu";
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
    <SheetBox
      actions={
        <StatisticMenu
          editor={editor}
          format={formatSigned}
          items={[{ label: t("initiative"), statistic: initiative, target: "initiative" }]}
          title={t("initiative")}
        />
      }
      title={t("initiative")}
    >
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
