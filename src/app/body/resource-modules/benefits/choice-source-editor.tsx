import { HStack, VStack } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { ChoiceSource } from "~/models/character-sheets/choices/schema";
import { creatureAbilitySchema } from "~/models/types/creature-ability";
import { creatureSkillSchema } from "~/models/types/creature-skill";
import { useFeatCategoryOptions } from "~/models/types/feat-category";
import { useResourceKindOptions } from "~/models/types/resource-kind";
import { spellLevels, parseSpellLevel } from "~/models/types/spell-level";
import { useSpellSchoolOptions } from "~/models/types/spell-school";
import Input from "~/ui/input";
import Search from "~/ui/search";
import Select from "~/ui/select";
import { normalizeString } from "~/utils/string";
import { useResourceEditorLang } from "../resource-editor-language-context";
import ExplicitOptionsEditor from "./explicit-options-editor";
import { useChoiceOptions } from "./use-choice-options";

//------------------------------------------------------------------------------
// Choice Source Editor Props
//------------------------------------------------------------------------------

type ChoiceSourceEditorProps = {
  invalidKey: boolean;
  invalidDefaults: boolean;
  value: ChoiceSource;
  onChange: (value: ChoiceSource) => void;
};

//------------------------------------------------------------------------------
// Choice Source Editor
//------------------------------------------------------------------------------

export default function ChoiceSourceEditor({
  invalidDefaults,
  invalidKey,
  value: c,
  onChange: update,
}: ChoiceSourceEditorProps) {
  const common = { key: c.key };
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
        <Input
          size="xs"
          aria-invalid={invalidKey}
          placeholder={t("key")}
          value={c.key ?? ""}
          onValueChange={(key) => update({ ...c, key: key || undefined })}
        />
      </HStack>{" "}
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
              (invalidDefaults || c.default_ids.some((id) => !defaults.some((o) => o.value === id)))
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

const enumTypes = ["ability", "skill"] as const;

//------------------------------------------------------------------------------
// Available Choice Types
//------------------------------------------------------------------------------

const types = ["explicit", "resource", ...enumTypes] as const;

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
  explicit: { en: "Custom options", it: "Opzioni personalizzate" },
  key: { en: "Key (optional)", it: "Chiave (facoltativa)" },
  resource: { en: "Resource", it: "Risorsa" },
  skill: { en: "Skill", it: "Abilità" },
  type: { en: "Choice type", it: "Tipo di scelta" },
};
