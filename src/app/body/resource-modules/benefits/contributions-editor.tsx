import { HStack, Text, VStack } from "@chakra-ui/react";
import { PlusIcon } from "lucide-react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { BenefitContribution } from "~/models/character-sheets/benefit";
import type { Choice } from "~/models/character-sheets/choices/schema";
import type { FormulaReferences } from "~/models/character-sheets/formula";
import IconButton from "~/ui/icon-button";
import SortableListDropIndicator from "~/ui/sortable-list-drop-indicator";
import SortableListHandle from "~/ui/sortable-list-handle";
import { useSortableList } from "~/ui/use-sortable-list";
import ContributionEditor from "./contribution-editor";

//------------------------------------------------------------------------------
// Contributions Editor Props
//------------------------------------------------------------------------------

type ContributionsEditorProps = {
  choices: Choice[];
  allowSelf?: boolean;
  references?: FormulaReferences;
  onChange: (next: BenefitContribution[]) => void;
  value: BenefitContribution[];
};

//------------------------------------------------------------------------------
// Contributions Editor
//------------------------------------------------------------------------------

export default function ContributionsEditor({
  choices,
  allowSelf,
  references,
  onChange,
  value,
}: ContributionsEditorProps) {
  const { t } = useI18nLangContext(labels);
  const sortable = useSortableList(
    value.map((_, index) => ({ id: String(index) })),
    (id, to) => {
      const next = [...value];
      const [entry] = next.splice(Number(id), 1);
      if (!entry) return;
      next.splice(to, 0, entry);
      onChange(next);
    },
  );
  return (
    <>
      <HStack justify="space-between" minH={6}>
        <Text fontSize="xs" fontWeight="semibold" lineHeight="short">
          {t("effects")}
        </Text>
        <IconButton
          Icon={PlusIcon}
          label={t("add_effect")}
          size="xs"
          variant="ghost"
          onClick={() =>
            onChange([...value, { formula: "0", operation: "add", target: "armor_class" }])
          }
        />
      </HStack>
      <VStack align="stretch" gap={1.5} mt={-1.5}>
        {value.length === 0 && (
          <Text color="fg.muted" fontSize="xs">
            {t("empty")}
          </Text>
        )}
        {value.map((entry, index) => {
          const { dragHandleProps, dropPosition, itemProps } = sortable(String(index), index);
          return (
            <HStack key={index} align="start" gap={1} position="relative" {...itemProps}>
              {dropPosition && <SortableListDropIndicator gap={1.5} position={dropPosition} />}
              <SortableListHandle h={8} w={8} label={t("move")} {...dragHandleProps} />
              <ContributionEditor
                allowSelf={allowSelf}
                references={references}
                choices={choices}
                value={entry}
                onChange={(next) =>
                  onChange(value.map((current, i) => (i === index ? next : current)))
                }
                onRemove={() => onChange(value.filter((_, i) => i !== index))}
              />
            </HStack>
          );
        })}
      </VStack>
    </>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  add_effect: { en: "Add contribution", it: "Aggiungi contributo" },
  effects: { en: "Contributions", it: "Contributi" },
  empty: { en: "No contributions defined.", it: "Nessun contributo definito." },
  move: { en: "Reorder contribution", it: "Riordina contributo" },
};
