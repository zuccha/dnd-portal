import { VStack } from "@chakra-ui/react";
import { useState } from "react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { useActiveSourceReferenceResources } from "~/models/catalogue/catalogue";
import type { CharacterSheet, CustomContribution } from "~/models/character-sheets/character-sheet";
import type { SheetCatalogue } from "~/models/character-sheets/choices/resources";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import Field from "~/ui/field";
import Search from "~/ui/search";
import Select from "~/ui/select";
import { normalizeString } from "~/utils/string";
import { createUuid } from "~/utils/uuid";
import CharacterSheetWizard from "../../components/character-sheet-wizard";
import { useFeatSteps } from "../../components/use-feat-steps";

//------------------------------------------------------------------------------
// Feat Editor Props
//------------------------------------------------------------------------------

type FeatEditorProps = {
  catalogue: SheetCatalogue;
  character: CharacterSheet;
  grant?: ComputedCharacterSheet["feats"][number];
  onChange: (update: (sheet: CharacterSheet) => CharacterSheet) => void;
  onClose: () => void;
};

//------------------------------------------------------------------------------
// Feat Editor
//------------------------------------------------------------------------------

export default function FeatEditor({
  catalogue,
  character,
  grant,
  onChange,
  onClose,
}: FeatEditorProps) {
  const { lang, t } = useI18nLangContext(labels);
  const resources = useActiveSourceReferenceResources();
  const [id, setId] = useState(grant?.id);
  const [grantId] = useState(() =>
    grant?.origin.kind === "custom" ? grant.origin.id : createUuid(),
  );
  const max = Math.max(1, character.levels.length);
  const [level, setLevel] = useState(grant?.acquired_level ?? max);
  const manual = !grant || grant.origin.kind === "custom";
  const custom: CustomContribution[] =
    !grant && id
      ? [
          ...character.custom,
          {
            acquired_level: level,
            description: "",
            id: grantId,
            operation: "grant",
            target: "feats",
            value: id,
          },
        ]
      : character.custom.map((entry) =>
          entry.id === grantId && entry.target === "feats" && entry.operation === "grant"
            ? { ...entry, acquired_level: level }
            : entry,
        );
  const path = grant?.path ?? `${grantId}/${id}`;
  const { steps, featChoices } = useFeatSteps({ ...character, custom }, catalogue, { path });
  const root = steps.find((step) => step.id === path);
  const options = resources
    .filter((r) => r.kind === "feat" && !r.is_abstract)
    .map((r) => ({ label: r.name[lang] || t("unnamed"), value: r.id }))
    .sort((a, b) => a.label.localeCompare(b.label, lang));
  return (
    <CharacterSheetWizard
      firstIncomplete
      onClose={onClose}
      onSave={() => onChange((sheet) => ({ ...sheet, custom, feat_choices: featChoices }))}
      steps={[
        {
          content: (
            <VStack align="stretch" gap={4}>
              {!grant && (
                <Field label={t("feat")}>
                  <Search
                    withinDialog
                    size="sm"
                    aria-label={t("feat")}
                    emptyLabel={t("empty")}
                    options={options}
                    placeholder={t("feat")}
                    onFilter={(o, q) => normalizeString(o.label).includes(normalizeString(q))}
                    value={id}
                    onValueChange={setId}
                  />
                </Field>
              )}
              {manual && (
                <Field label={t("level")}>
                  <Select.Enum
                    withinDialog
                    size="sm"
                    aria-label={t("level")}
                    options={Array.from({ length: max }, (_, i) => ({
                      label: String(i + 1),
                      value: String(i + 1),
                    }))}
                    value={String(level)}
                    onValueChange={(v) => setLevel(Number(v))}
                  />
                </Field>
              )}
              {root?.content}
            </VStack>
          ),
          emptyLabel: t("unselected"),
          id: "feat",
          resource: root?.resource ?? (id ? { answers: [], id, kind: "feat" } : undefined),
          title: grant ? catalogue.feat.get(grant.id)?.name[lang] || t("edit") : t("add"),
          valid: !!id && (root?.valid ?? true),
        },
        ...steps.filter((step) => step.id !== path),
      ]}
    />
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  add: { en: "Add feat", it: "Aggiungi talento" },
  edit: { en: "Edit feat", it: "Modifica talento" },
  empty: { en: "No results", it: "Nessun risultato" },
  feat: { en: "Feat", it: "Talento" },
  level: { en: "Acquisition level", it: "Livello di acquisizione" },
  unnamed: { en: "<Unnamed>", it: "<Senza Nome>" },
  unselected: { en: "No feat selected", it: "Nessun talento selezionato" },
};
