import { Center } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import { useTranslateCreatureSize } from "~/models/types/creature-size";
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
  const { lang, t } = useI18nLangContext(i18nContext);
  const translate = useTranslateCreatureSize(lang);
  const { size } = computed.carrying_capacity;

  return (
    <SheetBox
      actions={
        <StatisticMenu
          editor={editor}
          title={t("size")}
          items={[
            {
              label: t("size"),
              statistic: {
                contributions: computed.trait_contributions.filter((c) => c.target === "size"),
                value: computed.size ? translate(computed.size) : undefined,
              },
              target: "size",
            },
            {
              label: t("carry"),
              statistic: {
                contributions: computed.trait_contributions.filter(
                  (c) => c.target === "carrying_capacity.size",
                ),
                value: size ? translate(size) : undefined,
              },
              target: "carrying_capacity.size",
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
  carry: { en: "Carrying size", it: "Taglia per il trasporto" },
  size: { en: "Size", it: "Taglia" },
};
