import { HStack, Text, VStack, Input as NumberInput } from "@chakra-ui/react";
import { PlusIcon, XIcon } from "lucide-react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { validField } from "~/models/character-sheets/choices/resolve";
import type {
  ChoiceSource,
  ChoiceField,
  ChoiceOption,
} from "~/models/character-sheets/choices/schema";
import { useResourceKindOptions } from "~/models/types/resource-kind";
import IconButton from "~/ui/icon-button";
import Input from "~/ui/input";
import Select from "~/ui/select";
import SortableListDropIndicator from "~/ui/sortable-list-drop-indicator";
import SortableListHandle from "~/ui/sortable-list-handle";
import { useSortableList } from "~/ui/use-sortable-list";
import { createUuid } from "~/utils/uuid";
import { useResourceEditorLang } from "../resource-editor-language-context";
import BenefitResourceSearch from "./benefit-resource-search";
import { useChoiceOptions } from "./use-choice-options";

//------------------------------------------------------------------------------
// Explicit Options Editor Props
//------------------------------------------------------------------------------

type ExplicitOptionsEditorProps = {
  choice: Extract<ChoiceSource, { type: "explicit" }>;
  onChange: (next: Extract<ChoiceSource, { type: "explicit" }>) => void;
};

//------------------------------------------------------------------------------
// Explicit Options Editor
//------------------------------------------------------------------------------

export default function ExplicitOptionsEditor({ choice, onChange }: ExplicitOptionsEditorProps) {
  const { fields, options } = choice;
  const { lang } = useResourceEditorLang();
  const { t } = useI18nLangContext(labels);
  const kinds = [...useResourceKindOptions()].sort((a, b) => a.label.localeCompare(b.label, lang));
  const available = useChoiceOptions();
  const sortableField = useSortableList(
    fields.map((_, i) => ({ id: String(i) })),
    (id, to) => {
      const next = [...fields];
      const [moved] = next.splice(Number(id), 1);
      if (!moved) return;
      next.splice(to, 0, moved);
      onChange({ ...choice, fields: next });
    },
  );
  const sortable = useSortableList(options, (id, index) => {
    const option = options.find((o) => o.id === id);
    if (!option) return;
    const next = options.filter((o) => o.id !== id);
    next.splice(index, 0, option);
    onChange({ ...choice, options: next });
  });
  function changeField(index: number, next?: ChoiceField) {
    const old = fields[index]!;
    const updated = fields.slice();
    updated.splice(index, 1, ...(next ? [next] : []));
    onChange({
      ...choice,
      fields: updated,
      options: options.map((o) => {
        const values = { ...o.values };
        const current = values[old.key];
        delete values[old.key];
        if (
          next &&
          current !== undefined &&
          validField(next, current) &&
          !(old.type === "resource" && next.type === "resource" && old.kind !== next.kind)
        )
          values[next.key] = current;
        return { ...o, values };
      }),
    });
  }
  function update(option: ChoiceOption) {
    onChange({ ...choice, options: options.map((o) => (o.id === option.id ? option : o)) });
  }
  return (
    <>
      <HStack justify="space-between">
        <Text fontSize="xs" fontWeight="semibold">
          {t("fields")}
        </Text>
        <IconButton
          size="xs"
          variant="ghost"
          Icon={PlusIcon}
          label={t("add_field")}
          onClick={() =>
            onChange({ ...choice, fields: [...fields, { key: "", name: {}, type: "number" }] })
          }
        />
      </HStack>
      {fields.length === 0 ? (
        <Text color="fg.muted" fontSize="xs">
          {t("empty_fields")}
        </Text>
      ) : (
        <VStack align="stretch" gap={1.5}>
          {fields.map((f, i) => {
            const { key, name } = f;
            const { dragHandleProps, dropPosition, itemProps } = sortableField(String(i), i);
            return (
              <HStack key={i} align="start" gap={1} position="relative" {...itemProps}>
                {dropPosition && <SortableListDropIndicator gap={1.5} position={dropPosition} />}
                <SortableListHandle h={8} w={8} label={t("move_field")} {...dragHandleProps} />
                <VStack flex={1} minW={0} gap={1} align="stretch">
                  <HStack gap={1}>
                    <Input
                      size="xs"
                      bg="bg.info"
                      placeholder={t("field")}
                      value={name[lang] ?? ""}
                      onValueChange={(v) => changeField(i, { ...f, name: { ...name, [lang]: v } })}
                    />
                    <Input
                      size="xs"
                      placeholder={t("key")}
                      value={key}
                      onValueChange={(key) => changeField(i, { ...f, key })}
                    />
                  </HStack>
                  <HStack gap={1}>
                    <Select.Enum
                      size="xs"
                      options={types.map((value) => ({ label: t(value), value }))}
                      value={f.type === "enum" ? f.enum : f.type}
                      onValueChange={(type) =>
                        changeField(
                          i,
                          type === "resource"
                            ? { key, kind: "damage_type", name, type }
                            : type === "number"
                              ? { key, name, type }
                              : { enum: type, key, name, type: "enum" },
                        )
                      }
                    />
                    {f.type === "resource" && (
                      <Select.Enum
                        size="xs"
                        options={kinds}
                        value={f.kind}
                        onValueChange={(kind) => changeField(i, { ...f, kind })}
                      />
                    )}
                  </HStack>
                </VStack>
                <IconButton
                  size="xs"
                  variant="ghost"
                  Icon={XIcon}
                  label={t("remove")}
                  onClick={() => changeField(i)}
                />
              </HStack>
            );
          })}
        </VStack>
      )}
      <HStack justify="space-between">
        <Text fontSize="xs" fontWeight="semibold">
          {t("options")}
        </Text>
        <IconButton
          size="xs"
          variant="ghost"
          Icon={PlusIcon}
          label={t("add_option")}
          onClick={() =>
            onChange({
              ...choice,
              options: [...options, { id: createUuid(), key: "", name: {}, values: {} }],
            })
          }
        />
      </HStack>
      {options.length === 0 ? (
        <Text color="fg.muted" fontSize="xs">
          {t("empty_options")}
        </Text>
      ) : (
        <VStack align="stretch" gap={1.5}>
          {options.map((o, i) => {
            const { dragHandleProps, dropPosition, itemProps } = sortable(o.id, i);
            return (
              <HStack key={o.id} position="relative" align="start" gap={1} {...itemProps}>
                {dropPosition && <SortableListDropIndicator position={dropPosition} gap={1.5} />}
                <SortableListHandle h={8} w={8} label={t("move")} {...dragHandleProps} />
                <VStack flex={1} minW={0} align="stretch" gap={1}>
                  <HStack gap={1}>
                    <Input
                      size="xs"
                      bg="bg.info"
                      placeholder={t("option")}
                      value={o.name[lang] ?? ""}
                      onValueChange={(v) => update({ ...o, name: { ...o.name, [lang]: v } })}
                    />
                    <Input
                      size="xs"
                      placeholder={t("key")}
                      value={o.key}
                      onValueChange={(key) => update({ ...o, key })}
                    />
                  </HStack>
                  {fields.map((f, index) => {
                    const value = o.values[f.key];
                    const label = f.name[lang] || f.key;
                    const change = (v: string | number) =>
                      update({ ...o, values: { ...o.values, [f.key]: v } });
                    return (
                      <HStack key={index}>
                        <Text fontSize="xs" flexShrink={0} whiteSpace="nowrap">
                          {label}
                        </Text>
                        {f.type === "number" ? (
                          <NumberInput
                            size="xs"
                            type="number"
                            disabled={!f.key}
                            aria-label={label}
                            value={value ?? ""}
                            onChange={(e) =>
                              change(e.target.value === "" ? "" : Number(e.target.value))
                            }
                          />
                        ) : f.type === "resource" ? (
                          <BenefitResourceSearch
                            label={label}
                            disabled={!f.key}
                            options={available(f)}
                            value={String(value ?? "")}
                            onChange={change}
                          />
                        ) : (
                          <Select.Enum
                            size="xs"
                            disabled={!f.key}
                            aria-label={label}
                            aria-invalid={!validField(f, value)}
                            options={available(f)}
                            value={String(value ?? "")}
                            onValueChange={change}
                          />
                        )}
                      </HStack>
                    );
                  })}
                </VStack>
                <IconButton
                  Icon={XIcon}
                  label={t("remove")}
                  size="xs"
                  variant="ghost"
                  onClick={() =>
                    onChange({ ...choice, options: options.filter((item) => item.id !== o.id) })
                  }
                />
              </HStack>
            );
          })}
        </VStack>
      )}
    </>
  );
}

//------------------------------------------------------------------------------
// Field Types
//------------------------------------------------------------------------------

const types = ["number", "ability", "skill", "resource"] as const;

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  ability: { en: "Ability", it: "Caratteristica" },
  add_field: { en: "Add field", it: "Aggiungi campo" },
  add_option: { en: "Add option", it: "Aggiungi opzione" },
  field: { en: "Field name", it: "Nome del campo" },
  empty_fields: { en: "No fields defined.", it: "Nessun campo definito." },
  empty_options: { en: "No options defined.", it: "Nessuna opzione definita." },
  fields: { en: "Fields", it: "Campi" },
  key: { en: "Key", it: "Chiave" },
  move: { en: "Reorder option", it: "Riordina opzione" },
  move_field: { en: "Reorder field", it: "Riordina campo" },
  number: { en: "Number", it: "Numero" },
  option: { en: "Option name", it: "Nome dell'opzione" },
  options: { en: "Options", it: "Opzioni" },
  remove: { en: "Remove", it: "Rimuovi" },
  resource: { en: "Resource", it: "Risorsa" },
  skill: { en: "Skill", it: "Abilità" },
};
