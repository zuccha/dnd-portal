import { Dialog, Portal, VStack } from "@chakra-ui/react";
import { useState } from "react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { useActiveSourceReferenceResources } from "~/models/catalogue/catalogue";
import type { CharacterSheet } from "~/models/character-sheets/character-sheet";
import { resolveChoices } from "~/models/character-sheets/choices/resolve";
import type { SheetCatalogue } from "~/models/character-sheets/choices/resources";
import { useCreatureSizeOptions } from "~/models/types/creature-size";
import Button from "~/ui/button";
import Field from "~/ui/field";
import Search from "~/ui/search";
import Select from "~/ui/select";
import { normalizeString } from "~/utils/string";
import ChoiceFields from "../../components/choice-fields";

//------------------------------------------------------------------------------
// Species Editor Props
//------------------------------------------------------------------------------

type SpeciesEditorProps = {
  catalogue: SheetCatalogue;
  character: CharacterSheet;
  onClose: () => void;
  onSave: (species: NonNullable<CharacterSheet["species"]>) => void;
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
  const [draft, setDraft] = useState(character.species);
  const species = draft && catalogue.species.get(draft.id);
  const sizes = useCreatureSizeOptions().filter((o) => species?.sizes.includes(o.value));
  const size =
    sizes.length === 1 ? sizes[0]?.value : sizes.find((o) => o.value === draft?.size)?.value;
  const answers = resolveChoices(
    species?.choices ?? [],
    draft?.choices ?? {},
    character.levels.length,
    catalogue,
    character.illumination,
  ).answers.filter((answer) => answer.status !== "inactive");
  const valid =
    species &&
    !species.is_abstract &&
    (!sizes.length || size) &&
    answers.every((a) => a.status === "complete");
  const byName = (a: { label: string }, b: { label: string }) =>
    a.label.localeCompare(b.label, lang);
  const speciesOptions = resources
    .filter((r) => r.kind === "species" && !r.is_abstract)
    .map((r) => ({ label: r.name[lang] || t("unnamed"), value: r.id }))
    .sort(byName);

  return (
    <Dialog.Root
      open
      placement="center"
      scrollBehavior="inside"
      onOpenChange={({ open }) => {
        if (!open) onClose();
      }}
    >
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content>
            <Dialog.Header>
              <Dialog.Title>{t("edit")}</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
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
                      withinDialog
                      size="sm"
                      aria-label={t("size")}
                      disabled={sizes.length === 1}
                      options={sizes}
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
            </Dialog.Body>
            <Dialog.Footer>
              <Button variant="ghost" onClick={onClose}>
                {t("cancel")}
              </Button>
              <Button
                disabled={!valid}
                onClick={() => {
                  if (!species || !valid) return;
                  onSave({
                    choices: {
                      ...draft?.choices,
                      ...Object.fromEntries(
                        answers.map(({ choice, selected }) => [choice.id, selected]),
                      ),
                    },
                    id: species.id,
                    size: size ?? null,
                  });
                  onClose();
                }}
              >
                {t("save")}
              </Button>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  cancel: { en: "Cancel", it: "Annulla" },
  edit: { en: "Edit species", it: "Modifica specie" },
  empty: { en: "No results", it: "Nessun risultato" },
  save: { en: "Save", it: "Salva" },
  size: { en: "Size", it: "Taglia" },
  species: { en: "Species", it: "Specie" },
  unnamed: { en: "<Unnamed>", it: "<Senza Nome>" },
};
