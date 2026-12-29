import { Center } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { ComputedStatistic } from "~/models/character-sheets/contribution";
import { type CreatureSize, useTranslateCreatureSize } from "~/models/types/creature-size";
import { formatSigned } from "~/utils/number";
import SheetBox from "../../components/sheet-box";
import StatisticMenu from "../../components/statistic-menu";
import type { StatisticControls } from "../../components/statistic-value";

//------------------------------------------------------------------------------
// Size Box Props
//------------------------------------------------------------------------------

type SizeBoxProps = {
  editor: StatisticControls;
  modifier: ComputedStatistic;
  size: CreatureSize | null;
};

//------------------------------------------------------------------------------
// Size Box
//------------------------------------------------------------------------------

export default function SizeBox({ editor, modifier, size }: SizeBoxProps) {
  const { lang, t } = useI18nLangContext(i18nContext);
  const translateSize = useTranslateCreatureSize(lang);

  return (
    <SheetBox
      actions={
        <StatisticMenu
          editor={editor}
          title={t("size")}
          format={formatSigned}
          items={[
            { label: t("carry"), statistic: modifier, target: "carrying_capacity.size_modifier" },
          ]}
        />
      }
      title={t("size")}
    >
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
  carry: { en: "Carrying capacity size modifier", it: "Modificatore di taglia per il trasporto" },
  size: { en: "Size", it: "Taglia" },
};
