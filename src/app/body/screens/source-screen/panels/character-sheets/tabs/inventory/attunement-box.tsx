import { HStack, Text } from "@chakra-ui/react";
import { UnlinkIcon } from "lucide-react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import IconButton from "~/ui/icon-button";
import SheetBox from "../../components/sheet-box";
import StatisticValue, { type StatisticControls } from "../../components/statistic-value";

//------------------------------------------------------------------------------
// Attunement Box Props
//------------------------------------------------------------------------------

type AttunementBoxProps = {
  attunement: ComputedCharacterSheet["attunement"];
  editor: StatisticControls;
  items: ComputedCharacterSheet["inventory"]["items"];
  names: Map<string, string>;
  onEnd: (id: string) => void;
};

//------------------------------------------------------------------------------
// Attunement Box
//------------------------------------------------------------------------------

export default function AttunementBox({
  attunement: { maximum, used },
  editor,
  items,
  names,
  onEnd,
}: AttunementBoxProps) {
  const { t } = useI18nLangContext(labels);
  return (
    <SheetBox title={t("title")} fontSize="sm">
      <HStack px={3} py={2} justify="space-between">
        <Text color="fg.muted">{t("slots")}</Text>
        <Text color={used > (maximum.value ?? 0) ? "fg.error" : undefined} fontWeight="semibold">
          {used}/
          <StatisticValue
            editor={editor}
            label={t("title")}
            target="attunement.maximum"
            statistic={maximum}
          />
        </Text>
      </HStack>
      {items.map((item) => (
        <HStack key={item.id} px={3} py={1} justify="space-between">
          <Text overflowWrap="anywhere">
            {names.get(item.id)}
            {item.attunement_cost > 1 && ` (${item.attunement_cost})`}
          </Text>
          <IconButton
            Icon={UnlinkIcon}
            size="2xs"
            variant="ghost"
            cursor="pointer"
            label={t("end")}
            aria-label={`${t("end")}: ${names.get(item.id)}`}
            onClick={() => onEnd(item.id)}
          />
        </HStack>
      ))}
    </SheetBox>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  end: { en: "End attunement", it: "Interrompi sintonia" },
  slots: { en: "Slots used", it: "Posti occupati" },
  title: { en: "Attunement", it: "Sintonia" },
};
