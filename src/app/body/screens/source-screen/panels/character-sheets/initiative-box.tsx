import { Text } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { ComputedStatistic } from "~/models/character-sheets/contribution";
import { formatSigned } from "~/utils/number";
import SheetBox from "./sheet-box";

//------------------------------------------------------------------------------
// Initiative Box Props
//------------------------------------------------------------------------------

type InitiativeBoxProps = {
  initiative: ComputedStatistic;
};

//------------------------------------------------------------------------------
// Initiative Box
//------------------------------------------------------------------------------

export default function InitiativeBox({ initiative }: InitiativeBoxProps) {
  const { t } = useI18nLangContext(i18nContext);
  const { value } = initiative;

  return (
    <SheetBox title={t("initiative")}>
      <Text fontSize="xl" fontWeight="semibold" lineHeight="shorter" textAlign="center">
        {value === undefined ? "-" : formatSigned(value)}
      </Text>
    </SheetBox>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  initiative: { en: "Initiative", it: "Iniziativa" },
};
