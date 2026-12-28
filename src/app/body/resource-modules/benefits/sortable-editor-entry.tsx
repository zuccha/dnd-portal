import { Box, Button, HStack, Span, VStack } from "@chakra-ui/react";
import { ChevronDownIcon, ChevronRightIcon, XIcon } from "lucide-react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import IconButton from "~/ui/icon-button";
import SortableListDropIndicator from "~/ui/sortable-list-drop-indicator";
import SortableListHandle from "~/ui/sortable-list-handle";
import type { SortableListItemProps } from "~/ui/use-sortable-list";
import type { ReactNode } from "react";

//------------------------------------------------------------------------------
// Sortable Editor Entry Props
//------------------------------------------------------------------------------

type SortableEditorEntryProps = {
  children: ReactNode;
  invalid: boolean;
  onRemove: () => void;
  onToggle: () => void;
  open: boolean;
  sortable: SortableListItemProps;
  showHandle: boolean;
  summary: string;
  title: string;
};

//------------------------------------------------------------------------------
// Sortable Editor Entry
//------------------------------------------------------------------------------

export default function SortableEditorEntry({
  children,
  invalid,
  onRemove,
  onToggle,
  open,
  sortable,
  showHandle,
  summary,
  title,
}: SortableEditorEntryProps) {
  const { t } = useI18nLangContext(i18nContext);
  const { dragHandleProps, dropPosition, itemProps } = sortable;
  return (
    <Box
      borderColor={invalid ? "border.error" : undefined}
      borderWidth="thin"
      rounded="sm"
      position="relative"
      {...itemProps}
    >
      {dropPosition && <SortableListDropIndicator gap={1} position={dropPosition} />}
      <HStack gap={0} bg="bg.muted" pe={1} roundedTop="sm">
        {showHandle && <SortableListHandle label={`${t("drag")}: ${title}`} {...dragHandleProps} />}
        <Button
          type="button"
          variant="ghost"
          size="xs"
          flex={1}
          minW={0}
          justifyContent="start"
          aria-expanded={open}
          onClick={onToggle}
        >
          {open ? <ChevronDownIcon /> : <ChevronRightIcon />}
          <Span truncate>{title}</Span>
          <Span ms="auto" color="fg.muted" fontWeight="normal">
            {summary}
          </Span>
        </Button>
        <IconButton
          Icon={XIcon}
          label={`${t("remove")}: ${title}`}
          size="xs"
          variant="ghost"
          onClick={onRemove}
        />
      </HStack>
      {open && (
        <VStack align="stretch" p={2} gap={1.5}>
          {children}
        </VStack>
      )}
    </Box>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  drag: { en: "Reorder entry", it: "Riordina voce" },
  remove: { en: "Remove entry", it: "Rimuovi voce" },
};
