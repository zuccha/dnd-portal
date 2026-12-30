import { VStack } from "@chakra-ui/react";
import { useState } from "react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { useActiveSourceReferenceResources } from "~/models/catalogue/catalogue";
import type { CharacterSheet } from "~/models/character-sheets/character-sheet";
import type { SheetCatalogue } from "~/models/character-sheets/choices/resources";
import { computeCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import ChoiceFields from "./choice-fields";
import type { WizardStep } from "./character-sheet-wizard";

//------------------------------------------------------------------------------
// Feat Steps
//------------------------------------------------------------------------------

export function useFeatSteps(
  character: CharacterSheet,
  catalogue: SheetCatalogue,
  root: "background" | "species" | { path: string },
) {
  const { lang, t } = useI18nLangContext(labels);
  const resources = useActiveSourceReferenceResources();
  const [draft, setDraft] = useState(character.feat_choices);
  const feats = computeCharacterSheet(
    { ...character, feat_choices: draft },
    catalogue,
  ).feats.flatMap((feat) => {
    if (feat.revoked) return [];
    if (typeof root === "string") {
      let source = feat.origin;
      while (source.kind === "feat" && source.granted_by) source = source.granted_by;
      if (source.kind !== root) return [];
    } else if (feat.path !== root.path && !feat.path.startsWith(`${root.path}/`)) return [];
    const choices = feat.choices.filter((answer) => answer.status !== "inactive");
    return choices.length || feat.error ? [{ ...feat, choices }] : [];
  });
  const featChoices = { ...character.feat_choices };
  for (const { path, choices } of feats) {
    featChoices[path] = {
      ...draft[path],
      ...Object.fromEntries(choices.map(({ choice, selected }) => [choice.id, selected])),
    };
  }
  const steps: WizardStep[] = feats.map(({ id, path, choices, error }) => ({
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
              setDraft((current) => ({
                ...current,
                [path]: { ...current[path], [choiceId]: selected },
              }))
            }
          />
        )}
      </VStack>
    ),
    id: path,
    resource: { answers: choices, id, kind: "feat" },
    title: catalogue.feat.get(id)?.name[lang] || t("unnamed"),
    valid: !error && choices.every((answer) => answer.status === "complete"),
  }));
  return { featChoices, steps };
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  unavailable: { en: "Cannot resolve this feat.", it: "Impossibile determinare questo talento." },
  unnamed: { en: "<Unnamed>", it: "<Senza Nome>" },
};
