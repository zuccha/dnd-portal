import { Box, Button, HStack, Text, VStack } from "@chakra-ui/react";
import { ChevronDownIcon, ChevronRightIcon, PlusIcon, XIcon } from "lucide-react";
import { useState } from "react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { Benefit } from "~/models/character-sheets/benefit";
import type { Choice } from "~/models/character-sheets/choices/schema";
import { isValidFormula } from "~/models/character-sheets/validate-benefits";
import IconButton from "~/ui/icon-button";
import Input from "~/ui/input";
import RichTextTextareaField from "~/ui/rich-text-textarea-field";
import SortableListDropIndicator from "~/ui/sortable-list-drop-indicator";
import SortableListHandle from "~/ui/sortable-list-handle";
import { useSortableList } from "~/ui/use-sortable-list";
import { createUuid } from "~/utils/uuid";
import { useResourceEditorLang } from "../resource-editor-language-context";
import BenefitUsageEditor from "./benefit-usage-editor";
import ContributionEditor from "./contribution-editor";

//------------------------------------------------------------------------------
// Benefits Editor Props
//------------------------------------------------------------------------------

type BenefitsEditorProps = {
  choices: Choice[];
  error?: string;
  onChange: (benefits: Benefit[]) => void;
  value: Benefit[];
};

//------------------------------------------------------------------------------
// Benefits Editor
//------------------------------------------------------------------------------

export default function BenefitsEditor({ choices, error, onChange, value }: BenefitsEditorProps) {
  const { lang } = useResourceEditorLang();
  const { t } = useI18nLangContext(i18nContext);
  const [active, setActive] = useState<string>();

  const getSortableItemProps = useSortableList(value, (id, toIndex) => {
    const fromIndex = value.findIndex((item) => item.id === id);
    const benefit = value[fromIndex];
    if (!benefit || fromIndex === toIndex) return;
    const next = [...value];
    next.splice(fromIndex, 1);
    next.splice(toIndex, 0, benefit);
    onChange(next);
  });

  function add() {
    const id = createUuid();
    onChange([...value, { contributions: [], description: {}, id, name: {} }]);
    setActive(id);
  }

  function update(id: string, patch: Partial<Benefit>) {
    onChange(value.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  }

  return (
    <VStack align="stretch" gap={1}>
      <HStack justify="space-between">
        <Text fontSize="sm" fontWeight="medium">
          {t("benefits")}
        </Text>
        <IconButton Icon={PlusIcon} size="xs" label={t("add")} variant="ghost" onClick={add} />
      </HStack>
      {value.map((benefit, index) => {
        const { activation, condition, contributions, description, id, name, uses } = benefit;
        const { dragHandleProps, dropPosition, itemProps } = getSortableItemProps(id, index);
        const open = id === active;
        const title = name[lang] || Object.values(name).find(Boolean) || t("name");
        return (
          <Box key={id} borderWidth="thin" rounded="sm" position="relative" {...itemProps}>
            {dropPosition && <SortableListDropIndicator gap={1} position={dropPosition} />}
            <HStack gap={0} bg="bg.muted" pe={1} roundedTop="sm">
              {value.length > 1 && (
                <SortableListHandle label={`${t("drag")}: ${title}`} {...dragHandleProps} />
              )}
              <Button
                type="button"
                variant="ghost"
                size="xs"
                flex={1}
                minW={0}
                justifyContent="start"
                aria-expanded={open}
                onClick={() => setActive(open ? undefined : id)}
              >
                {open ? <ChevronDownIcon /> : <ChevronRightIcon />}
                <Text as="span" truncate>
                  {title}
                </Text>
                <Text as="span" ms="auto" color="fg.muted" fontWeight="normal">
                  {contributions.length
                    ? `${t("effects")}: ${contributions.length}`
                    : activation || uses
                      ? t("usable")
                      : t("text_only")}
                </Text>
              </Button>
              <IconButton
                Icon={XIcon}
                label={`${t("remove")}: ${title}`}
                size="xs"
                variant="ghost"
                onClick={() => onChange(value.filter((item) => item.id !== id))}
              />
            </HStack>
            {open && (
              <VStack align="stretch" p={2} gap={2}>
                <Input
                  aria-label={t("name")}
                  bgColor="bg.info"
                  placeholder={t("name")}
                  size="sm"
                  aria-invalid={!!error && !Object.values(name).some((text) => text?.trim())}
                  value={name[lang] ?? ""}
                  onValueChange={(text) => update(id, { name: { ...name, [lang]: text } })}
                />
                <RichTextTextareaField
                  bgColor="bg.info"
                  label={t("description")}
                  placeholder={t("placeholder")}
                  rows={2}
                  size="sm"
                  value={description[lang] ?? ""}
                  onValueChange={(text) =>
                    update(id, { description: { ...description, [lang]: text } })
                  }
                />
                <BenefitUsageEditor
                  choices={choices}
                  activation={activation}
                  uses={uses}
                  onChange={(patch) => update(id, patch)}
                />
                <Input
                  aria-label={t("condition")}
                  aria-invalid={!isValidFormula(condition, "boolean", choices)}
                  placeholder={t("condition")}
                  size="xs"
                  value={condition ?? ""}
                  onValueChange={(text) => update(id, { condition: text || undefined })}
                />
                <HStack justify="space-between" minH={6}>
                  <Text fontSize="sm" fontWeight="semibold" lineHeight="short">
                    {t("effects")}
                  </Text>
                  <IconButton
                    Icon={PlusIcon}
                    label={t("add_effect")}
                    size="xs"
                    variant="ghost"
                    onClick={() =>
                      update(id, {
                        contributions: [
                          ...contributions,
                          { formula: "0", operation: "add", target: "armor_class" },
                        ],
                      })
                    }
                  />
                </HStack>
                {contributions.length > 0 && (
                  <VStack align="stretch" gap={1.5} mt={-2}>
                    {contributions.map((entry, index) => (
                      <ContributionEditor
                        choices={choices}
                        key={index}
                        value={entry}
                        onChange={(next) =>
                          update(id, {
                            contributions: contributions.map((current, i) =>
                              i === index ? next : current,
                            ),
                          })
                        }
                        onRemove={() =>
                          update(id, { contributions: contributions.filter((_, i) => i !== index) })
                        }
                      />
                    ))}
                  </VStack>
                )}
              </VStack>
            )}
          </Box>
        );
      })}
    </VStack>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  add: { en: "Add benefit", it: "Aggiungi beneficio" },
  add_effect: { en: "Add contribution", it: "Aggiungi contributo" },
  benefits: { en: "Benefits", it: "Benefici" },
  condition: { en: "Benefit condition (optional)", it: "Condizione del beneficio (facoltativa)" },
  description: { en: "Description", it: "Descrizione" },
  drag: { en: "Reorder benefit", it: "Riordina beneficio" },
  effects: { en: "Contributions", it: "Contributi" },
  name: { en: "Benefit name", it: "Nome del beneficio" },
  placeholder: {
    en: "Describe the benefit and when it applies",
    it: "Descrivi il beneficio e quando si applica",
  },
  remove: { en: "Remove benefit", it: "Rimuovi beneficio" },
  usable: { en: "Usable", it: "Utilizzabile" },
  text_only: { en: "Text only", it: "Solo testo" },
};
