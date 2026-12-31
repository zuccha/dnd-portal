import { Box, Flex, HStack, Text, VStack } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { useFormatGrams } from "~/measures/weight";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import SheetBox from "../../components/sheet-box";
import StatisticValue, { type StatisticControls } from "../../components/statistic-value";
import TraitValue from "../../components/trait-value";

//------------------------------------------------------------------------------
// Carrying Capacity Box Props
//------------------------------------------------------------------------------

type CarryingCapacityBoxProps = {
  computed: ComputedCharacterSheet;
  editor: StatisticControls;
};

//------------------------------------------------------------------------------
// Carrying Capacity Box
//------------------------------------------------------------------------------

export default function CarryingCapacityBox({ computed, editor }: CarryingCapacityBoxProps) {
  const { t } = useI18nLangContext(labels);
  const format = useFormatGrams();
  const { current, drag_lift_push, maximum } = computed.carrying_capacity;
  const limit = maximum.value;
  const over = limit !== undefined && current > limit;
  const { palette } = editor;
  return (
    <SheetBox title={t("title")} fontSize="sm">
      <HStack justify="space-between" px={3} py={2}>
        <Text color="fg.muted">{t("size")}</Text>
        <TraitValue computed={computed} editor={editor} target="carrying_capacity.size" />
      </HStack>
      <VStack align="stretch" gap={2} px={3} py={2}>
        <HStack justify="space-between" wrap="wrap">
          <Text color="fg.muted">{t("load")}</Text>
          <HStack gap={1} fontWeight="semibold" ms="auto">
            <Text color={over ? "fg.error" : undefined}>{format(current)}</Text>
            <Text color="fg.muted">/</Text>
            <StatisticValue
              editor={editor}
              label={t("title")}
              format={format}
              statistic={maximum}
              target="carrying_capacity.maximum"
            />
          </HStack>
        </HStack>
        {limit !== undefined && (
          <Flex aria-hidden bg="border" h={1.5} rounded="full" overflow="hidden">
            <Box
              bg={over ? "fg.error" : { base: palette[800], _dark: palette[100] }}
              flex={current}
            />
            <Box flex={Math.max(0, limit - current)} />
          </Flex>
        )}
      </VStack>
      <HStack justify="space-between" px={3} py={2}>
        <Text color="fg.muted">{t("drag")}</Text>
        <StatisticValue
          editor={editor}
          label={t("drag")}
          format={format}
          statistic={drag_lift_push}
          target="carrying_capacity.drag_lift_push"
        />
      </HStack>
    </SheetBox>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  drag: { en: "Drag, lift, push", it: "Trascinare, sollevare, spingere" },
  load: { en: "Carried weight", it: "Peso trasportato" },
  size: { en: "Carrying size", it: "Taglia per il trasporto" },
  title: { en: "Carrying Capacity", it: "Capacità di Carico" },
};
