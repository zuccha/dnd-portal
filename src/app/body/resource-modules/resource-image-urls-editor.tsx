import { HStack, Input, Span, Text } from "@chakra-ui/react";
import { PlusIcon, XIcon } from "lucide-react";
import { useMemo } from "react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import Field from "~/ui/field";
import IconButton from "~/ui/icon-button";
import SortableListDropIndicator from "~/ui/sortable-list-drop-indicator";
import SortableListHandle from "~/ui/sortable-list-handle";
import { useSortableList } from "~/ui/use-sortable-list";

//------------------------------------------------------------------------------
// Resource Image URLs Editor Props
//------------------------------------------------------------------------------

type ResourceImageUrlsEditorProps = {
  disabled: boolean;
  error?: string;
  onValueChange: (urls: string[]) => void;
  value: string[];
};

//------------------------------------------------------------------------------
// Resource Image URLs Editor
//------------------------------------------------------------------------------

export default function ResourceImageUrlsEditor({
  disabled,
  error,
  onValueChange,
  value,
}: ResourceImageUrlsEditorProps) {
  const { t } = useI18nLangContext({
    add: {
      en: "Add image",
      it: "Aggiungi immagine",
    },
    drag: {
      en: "Reorder image",
      it: "Riordina immagine",
    },
    empty: {
      en: "No image URLs specified.",
      it: "Nessun URL immagine specificato.",
    },
    label: {
      en: "Image URLs",
      it: "URL delle Immagini",
    },
    remove: {
      en: "Remove image",
      it: "Rimuovi immagine",
    },
    url: {
      en: "Image URL",
      it: "URL dell'immagine",
    },
  });

  const sortableItems = useMemo(
    () => Array.from({ length: value.length }, (_, index) => ({ id: String(index) })),
    [value.length],
  );
  const getSortableItemProps = useSortableList(sortableItems, (itemId, toIndex) => {
    if (disabled) return;
    const next = [...value];
    const [url] = next.splice(Number(itemId), 1);
    if (url === undefined) return;
    next.splice(toIndex, 0, url);
    onValueChange(next);
  });

  return (
    <Field
      error={error ? t(error) : undefined}
      label={
        <HStack position="relative" w="full">
          <Span pr={8}>{t("label")}</Span>
          <IconButton
            Icon={PlusIcon}
            aria-label={t("add")}
            disabled={disabled}
            label={t("add")}
            onClick={() => onValueChange([...value, ""])}
            position="absolute"
            right={0}
            size="2xs"
            top="50%"
            transform="translateY(-50%)"
            type="button"
            variant="ghost"
          />
        </HStack>
      }
    >
      {value.length === 0 && (
        <Text color="fg.muted" fontSize="sm">
          {t("empty")}
        </Text>
      )}
      {value.map((url, index) => {
        const { dragHandleProps, dropPosition, itemProps } = getSortableItemProps(
          String(index),
          index,
        );

        return (
          <HStack key={index} position="relative" w="full" {...itemProps}>
            {dropPosition && <SortableListDropIndicator gap={1.5} position={dropPosition} />}
            {!disabled && value.length > 1 && (
              <SortableListHandle label={t("drag")} {...dragHandleProps} />
            )}
            <Input
              aria-label={t("url")}
              disabled={disabled}
              onChange={(event) => {
                const next = [...value];
                next[index] = event.currentTarget.value;
                onValueChange(next);
              }}
              placeholder="https://..."
              value={url}
            />
            <IconButton
              Icon={XIcon}
              aria-label={t("remove")}
              disabled={disabled}
              label={t("remove")}
              onClick={() => onValueChange(value.filter((_, row) => row !== index))}
              size="sm"
              type="button"
              variant="ghost"
            />
          </HStack>
        );
      })}
    </Field>
  );
}
