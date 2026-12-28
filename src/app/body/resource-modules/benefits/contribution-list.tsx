import { HStack, Text, VStack } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { BenefitContribution } from "~/models/character-sheets/benefit";
import type { Choice } from "~/models/character-sheets/choices/schema";
import SortableListDropIndicator from "~/ui/sortable-list-drop-indicator";
import SortableListHandle from "~/ui/sortable-list-handle";
import { useSortableList } from "~/ui/use-sortable-list";
import ContributionEditor from "./contribution-editor";

//------------------------------------------------------------------------------
// Contribution List Props
//------------------------------------------------------------------------------

type ContributionListProps = {
  choices: Choice[];
  onChange: (next: BenefitContribution[]) => void;
  value: BenefitContribution[];
};

//------------------------------------------------------------------------------
// Contribution List
//------------------------------------------------------------------------------

export default function ContributionList({ choices, onChange, value }: ContributionListProps) {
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
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  empty: { en: "No contributions defined.", it: "Nessun contributo definito." },
  move: { en: "Reorder contribution", it: "Riordina contributo" },
};
