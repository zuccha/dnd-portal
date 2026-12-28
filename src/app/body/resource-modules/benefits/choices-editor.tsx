import { Box, Button, HStack, Input as NumberInput, Text, VStack } from "@chakra-ui/react";
import { ChevronDownIcon, ChevronRightIcon, PlusIcon, XIcon } from "lucide-react";
import { useState } from "react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { validChoice } from "~/models/character-sheets/choices/references";
import type { Choice } from "~/models/character-sheets/choices/schema";
import { creatureAbilitySchema } from "~/models/types/creature-ability";
import { creatureSkillSchema } from "~/models/types/creature-skill";
import { useResourceKindOptions } from "~/models/types/resource-kind";
import IconButton from "~/ui/icon-button";
import Input from "~/ui/input";
import RichTextTextareaField from "~/ui/rich-text-textarea-field";
import Select from "~/ui/select";
import SortableListDropIndicator from "~/ui/sortable-list-drop-indicator";
import SortableListHandle from "~/ui/sortable-list-handle";
import { useSortableList } from "~/ui/use-sortable-list";
import { createUuid } from "~/utils/uuid";
import { useResourceEditorLang } from "../resource-editor-language-context";
import ExplicitOptionsEditor from "./explicit-options-editor";
import { useChoiceOptions } from "./use-choice-options";

//------------------------------------------------------------------------------
// Choices Editor Props
//------------------------------------------------------------------------------

type ChoicesEditorProps = { value: Choice[]; onChange: (next: Choice[]) => void };

//------------------------------------------------------------------------------
// Choices Editor
//------------------------------------------------------------------------------

export default function ChoicesEditor({ value, onChange }: ChoicesEditorProps) {
  const { lang } = useResourceEditorLang();
  const { t } = useI18nLangContext(labels);
  const [active, setActive] = useState<string>();
  const kinds = [...useResourceKindOptions()].sort((a, b) => a.label.localeCompare(b.label, lang));
  const options = useChoiceOptions();
  const sortable = useSortableList(value, (id, to) => {
    const item = value.find((c) => c.id === id);
    if (!item) return;
    const next = value.filter((c) => c.id !== id);
    next.splice(to, 0, item);
    onChange(next);
  });
  function add() {
    const id = createUuid();
    onChange([
      ...value,
      {
        count: 1,
        description: {},
        fields: [],
        id,
        key: "",
        name: {},
        options: [],
        type: "explicit",
      },
    ]);
    setActive(id);
  }
  return (
    <VStack align="stretch" gap={1}>
      <HStack justify="space-between">
        <Text fontSize="sm" fontWeight="medium">
          {t("choices")}
        </Text>
        <IconButton Icon={PlusIcon} label={t("add")} onClick={add} size="xs" variant="ghost" />
      </HStack>
      {value.map((c, i) => {
        const { condition, count, description, id, key, name } = c;
        const common = { condition, count, description, id, key, name };
        const update = (next: Choice) =>
          onChange(value.map((item) => (item.id === id ? next : item)));
        const open = active === id;
        const { dragHandleProps, dropPosition, itemProps } = sortable(id, i);
        const title = name[lang] || Object.values(name).find(Boolean) || key || t("name");
        return (
          <Box
            key={id}
            position="relative"
            borderWidth="thin"
            borderColor={validChoice(c, value.slice(0, i)) ? undefined : "border.error"}
            rounded="sm"
            {...itemProps}
          >
            {dropPosition && <SortableListDropIndicator gap={1} position={dropPosition} />}
            <HStack bg="bg.muted" gap={0} pe={1}>
              {value.length > 1 && <SortableListHandle label={t("move")} {...dragHandleProps} />}
              <Button
                type="button"
                size="xs"
                variant="ghost"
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
                <Text as="span" ms="auto" color="fg.muted">
                  {key && `#${key}`}
                </Text>
              </Button>
              <IconButton
                Icon={XIcon}
                size="xs"
                variant="ghost"
                label={t("remove")}
                onClick={() => onChange(value.filter((item) => item.id !== id))}
              />
            </HStack>
            {open && (
              <VStack p={2} gap={1} align="stretch">
                <HStack gap={1}>
                  <Input
                    size="xs"
                    bg="bg.info"
                    placeholder={t("name")}
                    value={name[lang] ?? ""}
                    onValueChange={(v) => update({ ...c, name: { ...name, [lang]: v } })}
                  />
                  <Input
                    size="xs"
                    placeholder={t("key")}
                    value={key}
                    aria-invalid={
                      !/^[a-zA-Z_]\w*$/.test(key) ||
                      value.some((other) => other.id !== id && other.key === key)
                    }
                    onValueChange={(key) => update({ ...c, key })}
                  />
                </HStack>
                <RichTextTextareaField
                  label={null}
                  aria-label={t("description")}
                  rows={2}
                  size="xs"
                  bg="bg.info"
                  placeholder={t("description")}
                  value={description[lang] ?? ""}
                  onValueChange={(v) =>
                    update({ ...c, description: { ...description, [lang]: v } })
                  }
                />
                <HStack gap={1}>
                  <Select.Enum
                    size="xs"
                    aria-label={t("type")}
                    options={types.map((value) => ({ label: t(value), value }))}
                    value={c.type === "enum" ? c.enum : c.type}
                    onValueChange={(type) => {
                      if (type === (c.type === "enum" ? c.enum : c.type)) return;
                      if (type === "explicit") update({ ...common, fields: [], options: [], type });
                      else if (type === "resource")
                        update({ ...common, kind: "language", resource_ids: [], type });
                      else update({ ...common, enum: type, type: "enum", values: [] });
                    }}
                  />
                  {c.type === "resource" && (
                    <Select.Enum
                      size="xs"
                      options={kinds}
                      value={c.kind}
                      onValueChange={(kind) => update({ ...c, kind, resource_ids: [] })}
                    />
                  )}
                  <Text fontSize="xs">{t("count")}</Text>
                  <NumberInput
                    type="number"
                    min={1}
                    w={16}
                    flexShrink={0}
                    size="xs"
                    aria-label={t("count")}
                    value={count || ""}
                    onChange={(e) => update({ ...c, count: Number(e.target.value) })}
                  />
                </HStack>
                {c.type === "explicit" ? (
                  <ExplicitOptionsEditor choice={c} onChange={update} />
                ) : (
                  <Select.Enum
                    multiple
                    size="xs"
                    placeholder={t("any")}
                    options={options(c, false)}
                    value={c.type === "resource" ? c.resource_ids : c.values}
                    onValueChange={(values) => {
                      if (c.type === "resource") update({ ...c, resource_ids: values });
                      else if (c.enum === "skill")
                        update({ ...c, values: creatureSkillSchema.array().parse(values) });
                      else update({ ...c, values: creatureAbilitySchema.array().parse(values) });
                    }}
                  />
                )}
                <Input
                  size="xs"
                  placeholder={t("condition")}
                  value={condition ?? ""}
                  onValueChange={(v) => update({ ...c, condition: v || undefined })}
                />
              </VStack>
            )}
          </Box>
        );
      })}
    </VStack>
  );
}

//------------------------------------------------------------------------------
// Choice Types
//------------------------------------------------------------------------------

const types = ["explicit", "resource", "ability", "skill"] as const;

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  ability: { en: "Ability", it: "Caratteristica" },
  add: { en: "Add choice", it: "Aggiungi scelta" },
  any: { en: "All options", it: "Tutte le opzioni" },
  choices: { en: "Choices", it: "Scelte" },
  condition: { en: "Condition (optional)", it: "Condizione (facoltativa)" },
  count: { en: "Count", it: "Quantità" },
  description: { en: "Description", it: "Descrizione" },
  explicit: { en: "Custom options", it: "Opzioni personalizzate" },
  key: { en: "Key", it: "Chiave" },
  move: { en: "Reorder choice", it: "Riordina scelta" },
  name: { en: "Choice name", it: "Nome della scelta" },
  remove: { en: "Remove choice", it: "Rimuovi scelta" },
  resource: { en: "Resource", it: "Risorsa" },
  skill: { en: "Skill", it: "Abilità" },
  type: { en: "Choice type", it: "Tipo di scelta" },
};
