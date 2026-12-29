import { Center } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import { formatSigned } from "~/utils/number";
import SheetBox from "../../components/sheet-box";
import StatisticMenu from "../../components/statistic-menu";
import TraitValue from "../../components/trait-value";
import type { StatisticControls } from "../../components/statistic-value";

//------------------------------------------------------------------------------
// Size Box Props
//------------------------------------------------------------------------------

type SizeBoxProps = {
  editor: StatisticControls;
  computed: ComputedCharacterSheet;
};

//------------------------------------------------------------------------------
// Size Box
//------------------------------------------------------------------------------

export default function SizeBox({ editor, computed }: SizeBoxProps) {
  const { t } = useI18nLangContext(i18nContext);

  return (
    <SheetBox
      actions={
        <StatisticMenu
          editor={editor}
          title={t("size")}
          format={formatSigned}
          items={[
            {
              label: t("carry"),
              statistic: computed.carrying_capacity.size_modifier,
              target: "carrying_capacity.size_modifier",
            },
          ]}
        />
      }
      title={t("size")}
    >
      <Center flex={1} fontSize="xl" fontWeight="semibold" p={3} textAlign="center">
        <TraitValue editor={editor} computed={computed} target="size" />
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
