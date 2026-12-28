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
import Select from "~/ui/select";
import { useResourceEditorLang } from "../resource-editor-language-context";
import ExplicitOptionsEditor from "./explicit-options-editor";
import { useChoiceOptions } from "./use-choice-options";

//------------------------------------------------------------------------------
// Choice Editor Props
//------------------------------------------------------------------------------

type ChoiceEditorProps = { choices: Choice[]; value: Choice; onChange: (next: Choice) => void };

//------------------------------------------------------------------------------
// Choice Editor
//------------------------------------------------------------------------------

export default function ChoiceEditor({
  choices: value,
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
      {c.type === "resource" && (
        <Select.Enum
          multiple
          size="xs"
          placeholder={t("defaults")}
          options={options(c)}
          aria-invalid={
            !!c.default_ids?.length &&
            (c.default_ids.length !== c.count ||
              c.default_ids.some((id) => !options(c).some((o) => o.value === id)))
          }
          value={c.default_ids ?? []}
          onValueChange={(default_ids) => update({ ...c, default_ids })}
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
// Choice Types
//------------------------------------------------------------------------------

const types = ["explicit", "resource", "ability", "skill"] as const;

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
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
