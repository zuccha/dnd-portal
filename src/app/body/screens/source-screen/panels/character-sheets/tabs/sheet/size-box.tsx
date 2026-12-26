import { Center } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { type CreatureSize, useTranslateCreatureSize } from "~/models/types/creature-size";
import SheetBox from "../../components/sheet-box";

//------------------------------------------------------------------------------
// Size Box Props
//------------------------------------------------------------------------------

type SizeBoxProps = {
  size: CreatureSize | null;
};

//------------------------------------------------------------------------------
// Size Box
//------------------------------------------------------------------------------

export default function SizeBox({ size }: SizeBoxProps) {
  const { lang, t } = useI18nLangContext(i18nContext);
  const translateSize = useTranslateCreatureSize(lang);

  return (
    <SheetBox title={t("size")}>
      <Center flex={1} fontSize="xl" fontWeight="semibold" p={3} textAlign="center">
        {size ? translateSize(size) : "-"}
      </Center>
    </SheetBox>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  size: { en: "Size", it: "Taglia" },
};
