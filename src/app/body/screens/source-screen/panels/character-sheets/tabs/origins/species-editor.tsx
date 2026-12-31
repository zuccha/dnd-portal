import { VStack } from "@chakra-ui/react";
import { useState } from "react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { useActiveSourceReferenceResources } from "~/models/catalogue/catalogue";
import type { CharacterSheet } from "~/models/character-sheets/character-sheet";
import { resolveChoices } from "~/models/character-sheets/choices/resolve";
import type { SheetCatalogue } from "~/models/character-sheets/choices/resources";
import { collectArmor } from "~/models/character-sheets/sources/armor";
import { useCreatureSizeOptions } from "~/models/types/creature-size";
import Field from "~/ui/field";
import Search from "~/ui/search";
import Select from "~/ui/select";
import { normalizeString } from "~/utils/string";
import CharacterSheetWizard from "../../components/character-sheet-wizard";
import ChoiceFields from "../../components/choice-fields";
import { useFeatSteps } from "../../components/use-feat-steps";

//------------------------------------------------------------------------------
// Species Editor Props
//------------------------------------------------------------------------------

type SpeciesEditorProps = {
  catalogue: SheetCatalogue;
  character: CharacterSheet;
  firstIncomplete?: boolean;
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
  firstIncomplete,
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

  const [draft, setDraft] = useState(character.species);
  const sheet = { ...character, species: draft };
  const { answers, origin, species, valid } = speciesStepState(sheet, catalogue);
  const sizes = sizeOptions.filter((o) => species?.sizes.includes(o.value));
  const size = origin?.size ?? undefined;
  const { featChoices, steps } = useFeatSteps(
    { ...character, species: origin },
    catalogue,
    "species",
  );
  return (
    <CharacterSheetWizard
      firstIncomplete={firstIncomplete}
      onClose={onClose}
      onSave={() => {
        if (origin) onSave(origin, featChoices);
      }}
      steps={[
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
          emptyLabel: t("unselected"),
          id: "species",
          resource: species ? { answers, kind: "species", species, size } : undefined,
          title: t("edit"),
          valid,
        },
        ...steps,
      ]}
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
    collectArmor(sheet, catalogue),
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
// Translations
//------------------------------------------------------------------------------

const labels = {
  edit: { en: "Edit species", it: "Modifica specie" },
  empty: { en: "No results", it: "Nessun risultato" },
  size: { en: "Size", it: "Taglia" },
  species: { en: "Species", it: "Specie" },
  unnamed: { en: "<Unnamed>", it: "<Senza Nome>" },
  unselected: { en: "No species selected", it: "Nessuna specie selezionata" },
};
