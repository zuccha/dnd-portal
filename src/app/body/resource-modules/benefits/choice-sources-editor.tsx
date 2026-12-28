import { Box, HStack, Text, VStack } from "@chakra-ui/react";
import { PlusIcon, XIcon } from "lucide-react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { ChoiceSource } from "~/models/character-sheets/choices/schema";
import IconButton from "~/ui/icon-button";
import SortableListDropIndicator from "~/ui/sortable-list-drop-indicator";
import SortableListHandle from "~/ui/sortable-list-handle";
import { useSortableList } from "~/ui/use-sortable-list";
import ChoiceSourceEditor from "./choice-source-editor";

//------------------------------------------------------------------------------
// Choice Sources Editor Props
//------------------------------------------------------------------------------

type ChoiceSourcesEditorProps = {
  count: number;
  value: ChoiceSource[];
  onChange: (sources: ChoiceSource[]) => void;
};

//------------------------------------------------------------------------------
// Choice Sources Editor
//------------------------------------------------------------------------------

export default function ChoiceSourcesEditor({ count, value, onChange }: ChoiceSourcesEditorProps) {
  const { t } = useI18nLangContext(labels);
  const sortable = useSortableList(
    value.map((_, i) => ({ id: String(i) })),
    (id, to) => {
      const next = [...value];
      const [source] = next.splice(Number(id), 1);
      if (!source) return;
      next.splice(to, 0, source);
      onChange(next);
    },
  );
  const defaults = value.reduce(
    (n, s) => n + (s.type === "resource" ? (s.default_ids?.length ?? 0) : 0),
    0,
  );
  function add() {
    let i = value.length + 1;
    while (value.some((s) => s.key === `source_${i}`)) i++;
    onChange([...value, { fields: [], key: `source_${i}`, options: [], type: "explicit" }]);
  }
  return (
    <VStack align="stretch" gap={1.5}>
      <HStack justify="space-between" minH={6}>
        <Text fontSize="xs" fontWeight="semibold">
          {t("sources")}
        </Text>
        <IconButton size="xs" Icon={PlusIcon} label={t("add")} variant="ghost" onClick={add} />
      </HStack>
      {value.map((source, index) => {
        const { itemProps, dragHandleProps, dropPosition } = sortable(String(index), index);
        return (
          <HStack key={index} align="start" gap={1} position="relative" {...itemProps}>
            {dropPosition && <SortableListDropIndicator gap={1.5} position={dropPosition} />}
            {value.length > 1 && (
              <SortableListHandle h={8} w={8} label={t("move")} {...dragHandleProps} />
            )}
            <Box flex={1} minW={0}>
              <ChoiceSourceEditor
                value={source}
                invalidDefaults={defaults > 0 && defaults !== count}
                invalidKey={
                  (!!source.key && !/^[a-zA-Z_]\w*$/.test(source.key)) ||
                  value.some((other, i) => i !== index && source.key === other.key)
                }
                onChange={(next) => onChange(value.map((s, i) => (i === index ? next : s)))}
              />
            </Box>
            {value.length > 1 && (
              <IconButton
                size="xs"
                Icon={XIcon}
                variant="ghost"
                label={t("remove")}
                onClick={() => onChange(value.filter((_, i) => i !== index))}
              />
            )}
          </HStack>
        );
      })}
    </VStack>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  add: { en: "Add source", it: "Aggiungi sorgente" },
  move: { en: "Reorder source", it: "Riordina sorgente" },
  remove: { en: "Remove source", it: "Rimuovi sorgente" },
  sources: { en: "Sources", it: "Sorgenti" },
};
