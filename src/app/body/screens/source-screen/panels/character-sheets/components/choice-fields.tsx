import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { enumValues, type ResolvedChoice } from "~/models/character-sheets/choices/resolve";
import {
  matchesChoiceFilters,
  type SheetCatalogue,
} from "~/models/character-sheets/choices/resources";
import type { Choice } from "~/models/character-sheets/choices/schema";
import { selectionId } from "~/models/character-sheets/choices/sources";
import type { Resource } from "~/models/resources/resource";
import { useCreatureAbilityOptions } from "~/models/types/creature-ability";
import { useCreatureSkillOptions } from "~/models/types/creature-skill";
import Field from "~/ui/field";
import Search from "~/ui/search";
import Select from "~/ui/select";
import { normalizeString } from "~/utils/string";

//------------------------------------------------------------------------------
// Choice Fields Props
//------------------------------------------------------------------------------

type ChoiceFieldsProps = {
  answers: readonly ResolvedChoice[];
  catalogue: SheetCatalogue;
  onChange: (choiceId: string, selected: string[]) => void;
  resources: readonly Resource[];
};

//------------------------------------------------------------------------------
// Choice Fields
//------------------------------------------------------------------------------

export default function ChoiceFields({
  answers,
  catalogue,
  onChange,
  resources,
}: ChoiceFieldsProps) {
  const { lang, t } = useI18nLangContext(labels);
  const skills = useCreatureSkillOptions();
  const abilities = useCreatureAbilityOptions();

  function optionsFor(choice: Choice) {
    return choice.sources
      .flatMap((source) => {
        if (source.type === "explicit")
          return source.options.map((o) => ({
            label: o.name[lang] || o.key,
            value: selectionId(source, o.id),
          }));
        if (source.type === "enum") {
          const allowed = enumValues(source);
          return (source.enum === "skill" ? skills : abilities)
            .filter((o) => allowed.includes(o.value))
            .map((o) => ({ label: o.label, value: selectionId(source, o.value) }));
        }
        return resources
          .filter(
            (r) =>
              r.kind === source.kind &&
              (!source.resource_ids.length || source.resource_ids.includes(r.id)) &&
              matchesChoiceFilters(source, r.id, catalogue),
          )
          .map((r) => ({ label: r.name[lang] || t("unnamed"), value: selectionId(source, r.id) }));
      })
      .sort((a, b) => a.label.localeCompare(b.label, lang));
  }

  return answers.map(({ choice, selected, status }) => {
    if (status === "inactive") return null;
    const label = choice.name[lang] || choice.key;
    const options = optionsFor(choice);
    const change = (ids: string[]) => onChange(choice.id, ids);
    return (
      <Field
        key={choice.id}
        label={choice.count > 1 ? `${label} (${selected.length}/${choice.count})` : label}
        error={status === "invalid" ? t("invalid") : undefined}
      >
        {choice.count > 1 ? (
          <Select.Enum
            withinDialog
            size="sm"
            aria-label={label}
            multiple
            options={options}
            placeholder={label}
            value={selected}
            onValueChange={change}
          />
        ) : (
          <Search
            withinDialog
            size="sm"
            aria-label={label}
            options={options}
            emptyLabel={t("empty")}
            placeholder={label}
            onFilter={(o, q) => normalizeString(o.label).includes(normalizeString(q))}
            value={selected[0]}
            onValueChange={(id) => change(id ? [id] : [])}
          />
        )}
      </Field>
    );
  });
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  empty: { en: "No results", it: "Nessun risultato" },
  invalid: { en: "Invalid selection", it: "Selezione non valida" },
  unnamed: { en: "<Unnamed>", it: "<Senza Nome>" },
};
