import { HStack, Input as NumberInput, Text, VStack } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { Choice } from "~/models/character-sheets/choices/schema";
import { creatureAbilitySchema } from "~/models/types/creature-ability";
import { creatureSkillSchema } from "~/models/types/creature-skill";
import { useFeatCategoryOptions } from "~/models/types/feat-category";
import { useResourceKindOptions } from "~/models/types/resource-kind";
import { spellLevels, parseSpellLevel } from "~/models/types/spell-level";
import { useSpellSchoolOptions } from "~/models/types/spell-school";
import Input from "~/ui/input";
import RichTextTextareaField from "~/ui/rich-text-textarea-field";
import Search from "~/ui/search";
import Select from "~/ui/select";
import { normalizeString } from "~/utils/string";
import { useResourceEditorLang } from "../resource-editor-language-context";
import ChoiceOptionSelector from "./choice-option-selector";
import ExplicitOptionsEditor from "./explicit-options-editor";
import { useChoiceOptions } from "./use-choice-options";

//------------------------------------------------------------------------------
// Choice Editor Props
//------------------------------------------------------------------------------

type ChoiceEditorProps = {
  choices: Choice[];
  index: number;
  value: Choice;
  onChange: (next: Choice) => void;
};

//------------------------------------------------------------------------------
// Choice Editor
//------------------------------------------------------------------------------

export default function ChoiceEditor({
  choices: value,
  index,
  value: c,
  onChange: update,
}: ChoiceEditorProps) {
  const { condition, count, description, id, key, name } = c;
  const common = {
    condition,
    count,
    description,
    id,
    key,
    name,
    requires_option: c.requires_option,
  };
  const { lang } = useResourceEditorLang();
  const { t } = useI18nLangContext(labels);
  const kinds = [...useResourceKindOptions()].sort((a, b) => a.label.localeCompare(b.label, lang));
  const options = useChoiceOptions();
  const available = c.type === "resource" ? options(c, false) : [];
  const defaults =
    c.type === "resource" && c.resource_ids.length
      ? available.filter(({ value }) => c.resource_ids.includes(value))
      : available;
  const categories = useFeatCategoryOptions();
  const schools = useSpellSchoolOptions();
  return (
    <VStack gap={1.5} align="stretch">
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
      {c.type !== "explicit" && (
        <HStack gap={1}>
          <ChoiceOptionSelector
            choices={value.slice(0, index)}
            value={c.requires_option}
            onChange={(requires_option) => update({ ...c, requires_option })}
          />
        </HStack>
      )}
      <RichTextTextareaField
        label={null}
        aria-label={t("description")}
        rows={4}
        size="xs"
        bg="bg.info"
        placeholder={t("description")}
        value={description[lang] ?? ""}
        onValueChange={(v) => update({ ...c, description: { ...description, [lang]: v } })}
      />
      <HStack gap={1}>
        <Select.Enum
          size="xs"
          aria-label={t("type")}
          options={types.map((value) => ({ label: t(value), value }))}
          value={c.type === "enum" ? c.enum : c.type}
          onValueChange={(type) => {
            if (type === (c.type === "enum" ? c.enum : c.type)) return;
            if (type === "explicit")
              update({ ...common, fields: [], options: [], requires_option: undefined, type });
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
            onValueChange={(kind) =>
              update({
                ...c,
                default_ids: undefined,
                filters: undefined,
                kind,
                resource_ids: [],
              })
            }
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
      {c.type === "resource" && c.kind === "feat" && (
        <Select.Enum
          multiple
          size="xs"
          placeholder={t("categories")}
          options={categories}
          value={c.filters?.categories ?? []}
          onValueChange={(categories) => update({ ...c, filters: { categories } })}
        />
      )}
      {c.type === "resource" && c.kind === "spell" && (
        <HStack gap={1}>
          <Select.Enum
            multiple
            minW={0}
            size="xs"
            placeholder={t("classes")}
            options={options({
              type: "resource",
              kind: "character_class",
              key: "",
              name: {},
            })}
            value={c.filters?.class_ids ?? []}
            onValueChange={(class_ids) => update({ ...c, filters: { ...c.filters, class_ids } })}
          />
          <Select.Enum
            multiple
            minW={0}
            size="xs"
            placeholder={t("levels")}
            options={spellLevels.map((level) => ({
              label: String(level),
              value: String(level),
            }))}
            value={c.filters?.levels?.map(String) ?? []}
            onValueChange={(values) =>
              update({
                ...c,
                filters: { ...c.filters, levels: values.map(parseSpellLevel) },
              })
            }
          />
          <Select.Enum
            multiple
            minW={0}
            size="xs"
            placeholder={t("schools")}
            options={schools}
            value={c.filters?.schools ?? []}
            onValueChange={(schools) => update({ ...c, filters: { ...c.filters, schools } })}
          />
        </HStack>
      )}
      {c.type === "explicit" ? (
        <ExplicitOptionsEditor choice={c} onChange={update} />
      ) : c.type === "resource" ? (
        <HStack gap={1}>
          <ResourceChoices
            label={t("any")}
            options={available}
            value={c.resource_ids}
            onChange={(resource_ids) => update({ ...c, resource_ids })}
          />
          <ResourceChoices
            label={t("defaults")}
            options={defaults}
            value={c.default_ids ?? []}
            invalid={
              !!c.default_ids?.length &&
              (c.default_ids.length !== c.count ||
                c.default_ids.some((id) => !defaults.some((o) => o.value === id)))
            }
            onChange={(default_ids) => update({ ...c, default_ids })}
          />
        </HStack>
      ) : (
        <Select.Enum
          multiple
          size="xs"
          placeholder={t("any")}
          options={options(c, false)}
          value={c.values}
          onValueChange={(values) => {
            if (c.enum === "skill")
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
  );
}

//------------------------------------------------------------------------------
// Resource Choices Props
//------------------------------------------------------------------------------

type ResourceChoicesProps = {
  invalid?: boolean;
  label: string;
  onChange: (ids: string[]) => void;
  options: { label: string; value: string }[];
  value: string[];
};

//------------------------------------------------------------------------------
// Resource Choices
//------------------------------------------------------------------------------

function ResourceChoices({ invalid, label, onChange, options, value }: ResourceChoicesProps) {
  const { t } = useI18nLangContext(labels);
  const selected = options.filter((o) => value.includes(o.value)).map((o) => o.label);
  return (
    <Search
      aria-label={label}
      emptyLabel={t("empty")}
      flex={1}
      invalid={invalid}
      minW={0}
      multiple
      onFilter={(item, query) => normalizeString(item.label).includes(normalizeString(query))}
      onValueChange={onChange}
      options={options}
      placeholder={selected.join(", ") || label}
      size="xs"
      value={value}
      withinDialog
    />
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
  empty: { en: "No results", it: "Nessun risultato" },
  classes: { en: "Classes", it: "Classi" },
  defaults: { en: "Default selections", it: "Scelte predefinite" },
  levels: { en: "Levels", it: "Livelli" },
  categories: { en: "Feat categories", it: "Categorie di talenti" },
  schools: { en: "Schools", it: "Scuole" },
  ability: { en: "Ability", it: "Caratteristica" },
  any: { en: "All options", it: "Tutte le opzioni" },
  condition: { en: "Condition (optional)", it: "Condizione (facoltativa)" },
  count: { en: "Count", it: "Quantità" },
  description: { en: "Description", it: "Descrizione" },
  explicit: { en: "Custom options", it: "Opzioni personalizzate" },
  key: { en: "Key", it: "Chiave" },
  name: { en: "Choice name", it: "Nome della scelta" },
  resource: { en: "Resource", it: "Risorsa" },
  skill: { en: "Skill", it: "Abilità" },
  type: { en: "Choice type", it: "Tipo di scelta" },
};
