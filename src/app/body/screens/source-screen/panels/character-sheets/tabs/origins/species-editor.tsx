import { VStack } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { useActiveSourceReferenceResources } from "~/models/catalogue/catalogue";
import type { CharacterSheet } from "~/models/character-sheets/character-sheet";
import { resolveChoices } from "~/models/character-sheets/choices/resolve";
import type { SheetCatalogue } from "~/models/character-sheets/choices/resources";
import { computeCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import { useCreatureSizeOptions } from "~/models/types/creature-size";
import Field from "~/ui/field";
import Search from "~/ui/search";
import Select from "~/ui/select";
import { normalizeString } from "~/utils/string";
import CharacterSheetWizard from "../../components/character-sheet-wizard";
import ChoiceFields from "../../components/choice-fields";

//------------------------------------------------------------------------------
// Species Editor Props
//------------------------------------------------------------------------------

type SpeciesEditorProps = {
  catalogue: SheetCatalogue;
  character: CharacterSheet;
  onClose: () => void;
  onSave: (
    species: NonNullable<CharacterSheet["species"]>,
    featChoices: CharacterSheet["feat_choices"],
  ) => void;
};

//------------------------------------------------------------------------------
// Species Editor
//------------------------------------------------------------------------------

export default function SpeciesEditor({
  catalogue,
  character,
  onClose,
  onSave,
}: SpeciesEditorProps) {
  const { lang, t } = useI18nLangContext(labels);
  const resources = useActiveSourceReferenceResources();
  const sizeOptions = useCreatureSizeOptions();
  const byName = (a: { label: string }, b: { label: string }) =>
    a.label.localeCompare(b.label, lang);
  const speciesOptions = resources
    .filter((r) => r.kind === "species" && !r.is_abstract)
    .map((r) => ({ label: r.name[lang] || t("unnamed"), value: r.id }))
    .sort(byName);

  return (
    <CharacterSheetWizard
      character={character}
      onClose={onClose}
      onSave={(sheet) => {
        const { origin } = speciesStepState(sheet, catalogue);
        if (!origin) return;
        const featChoices = { ...character.feat_choices };
        for (const { path, choices } of speciesFeats(sheet, catalogue)) {
          featChoices[path] = {
            ...sheet.feat_choices[path],
            ...Object.fromEntries(choices.map(({ choice, selected }) => [choice.id, selected])),
          };
        }
        onSave(origin, featChoices);
      }}
      steps={(sheet, update) => {
        const { answers, origin, species, valid } = speciesStepState(sheet, catalogue);
        const draft = sheet.species;
        const sizes = sizeOptions.filter((o) => species?.sizes.includes(o.value));
        const size = origin?.size ?? undefined;
        const setDraft = (next: CharacterSheet["species"]) => update({ ...sheet, species: next });
        const feats = valid ? speciesFeats(sheet, catalogue) : [];
        return [
          {
            content: (
              <VStack align="stretch" gap={4}>
                <Field label={t("species")}>
                  <Search
                    withinDialog
                    size="sm"
                    aria-label={t("species")}
                    emptyLabel={t("empty")}
                    placeholder={t("species")}
                    options={speciesOptions}
                    onFilter={(o, q) => normalizeString(o.label).includes(normalizeString(q))}
                    value={draft?.id}
                    onValueChange={(id) =>
                      setDraft(
                        !id
                          ? null
                          : id === character.species?.id
                            ? character.species
                            : { choices: {}, id, size: null },
                      )
                    }
                  />
                </Field>
                {draft && sizes.length > 0 && (
                  <Field label={t("size")}>
                    <Select.Enum
                      key={draft.id}
                      withinDialog
                      size="sm"
                      aria-label={t("size")}
                      disabled={sizes.length === 1}
                      options={sizes}
                      placeholder={t("size")}
                      value={size}
                      onValueChange={(size) => setDraft({ ...draft, size })}
                    />
                  </Field>
                )}
                {draft && (
                  <ChoiceFields
                    answers={answers}
                    catalogue={catalogue}
                    resources={resources}
                    onChange={(choiceId, selected) =>
                      setDraft({ ...draft, choices: { ...draft.choices, [choiceId]: selected } })
                    }
                  />
                )}
              </VStack>
            ),
            id: "species",
            title: t("edit"),
            valid,
          },
          ...feats.map(({ id, path, choices, error }) => ({
            content: (
              <VStack align="stretch" gap={4}>
                {error ? (
                  t("unavailable")
                ) : (
                  <ChoiceFields
                    key={path}
                    answers={choices}
                    catalogue={catalogue}
                    resources={resources}
                    onChange={(choiceId, selected) =>
                      update({
                        ...sheet,
                        feat_choices: {
                          ...sheet.feat_choices,
                          [path]: { ...sheet.feat_choices[path], [choiceId]: selected },
                        },
                      })
                    }
                  />
                )}
              </VStack>
            ),
            id: path,
            title: catalogue.feat.get(id)?.name[lang] || t("unnamed"),
            valid: !error && choices.every((answer) => answer.status === "complete"),
          })),
        ];
      }}
    />
  );
}

//------------------------------------------------------------------------------
// Species Step State
//------------------------------------------------------------------------------

function speciesStepState(sheet: CharacterSheet, catalogue: SheetCatalogue) {
  const draft = sheet.species;
  const species = draft && catalogue.species.get(draft.id);
  const sizes = species?.sizes ?? [];
  const size =
    sizes.length === 1 ? sizes[0]! : draft?.size && sizes.includes(draft.size) ? draft.size : null;
  const answers = resolveChoices(
    species?.choices ?? [],
    draft?.choices ?? {},
    sheet.levels.length,
    catalogue,
    sheet.illumination,
  ).answers.filter((a) => a.status !== "inactive");
  const valid =
    !!species &&
    !species.is_abstract &&
    (!sizes.length || size !== null) &&
    answers.every((a) => a.status === "complete");
  const origin = draft && {
    choices: {
      ...draft.choices,
      ...Object.fromEntries(answers.map(({ choice, selected }) => [choice.id, selected])),
    },
    id: draft.id,
    size,
  };
  return { answers, origin, species, valid };
}

//------------------------------------------------------------------------------
// Species Feat Steps
//------------------------------------------------------------------------------

function speciesFeats(sheet: CharacterSheet, catalogue: SheetCatalogue) {
  return computeCharacterSheet(sheet, catalogue).feats.flatMap((feat) => {
    let source = feat.origin;
    while (source.kind === "feat" && source.granted_by) source = source.granted_by;
    if (source.kind !== "species") return [];
    const choices = feat.choices.filter((answer) => answer.status !== "inactive");
    return choices.length || feat.error ? [{ ...feat, choices }] : [];
  });
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  edit: { en: "Edit species", it: "Modifica specie" },
  empty: { en: "No results", it: "Nessun risultato" },
  size: { en: "Size", it: "Taglia" },
  species: { en: "Species", it: "Specie" },
  unavailable: { en: "Cannot resolve this feat.", it: "Impossibile determinare questo talento." },
  unnamed: { en: "<Unnamed>", it: "<Senza Nome>" },
};
