import { Dialog, Portal, Spacer, Text } from "@chakra-ui/react";
import { useState, type ReactNode } from "react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { CharacterSheet } from "~/models/character-sheets/character-sheet";
import Button from "~/ui/button";

//------------------------------------------------------------------------------
// Character Sheet Wizard Props
//------------------------------------------------------------------------------

type CharacterSheetWizardProps = {
  character: CharacterSheet;
  onClose: () => void;
  onSave: (draft: CharacterSheet) => void;
  steps: (
    draft: CharacterSheet,
    update: (next: CharacterSheet) => void,
  ) => [WizardStep, ...WizardStep[]];
};

//------------------------------------------------------------------------------
// Character Sheet Wizard
//------------------------------------------------------------------------------

export default function CharacterSheetWizard({
  character,
  onClose,
  onSave,
  steps,
}: CharacterSheetWizardProps) {
  const { t, ti } = useI18nLangContext(labels);
  const [draft, setDraft] = useState(character);
  const [stepId, setStepId] = useState<string>();
  const pages = steps(draft, setDraft);
  const index = Math.max(
    0,
    pages.findIndex((page) => page.id === stepId),
  );
  const page = pages[index]!;
  const previous = pages[index - 1];
  const next = pages[index + 1];
  const canContinue = next ? page.valid : pages.every((step) => step.valid);
  function advance() {
    if (!canContinue) return;
    if (next) {
      setStepId(next.id);
      return;
    }
    onSave(draft);
    onClose();
  }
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
            <Dialog.Header alignItems="center" justifyContent="space-between">
              <Dialog.Title aria-live="polite">{page.title}</Dialog.Title>
              {pages.length > 1 && (
                <Text color="fg.muted" fontSize="sm" whiteSpace="nowrap">
                  {ti("progress", String(index + 1), String(pages.length))}
                </Text>
              )}
            </Dialog.Header>
            <Dialog.Body key={page.id}>{page.content}</Dialog.Body>
            <Dialog.Footer>
              <Button variant="ghost" onClick={onClose}>
                {t("cancel")}
              </Button>
              <Spacer />
              {previous && (
                <Button variant="outline" onClick={() => setStepId(previous.id)}>
                  {t("back")}
                </Button>
              )}
              <Button disabled={!canContinue} onClick={advance}>
                {t(next ? "next" : "save")}
              </Button>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}

//------------------------------------------------------------------------------
// Wizard Step
//------------------------------------------------------------------------------

export type WizardStep = {
  content: ReactNode;
  id: string;
  title: ReactNode;
  valid: boolean;
};

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  back: { en: "Back", it: "Indietro" },
  cancel: { en: "Cancel", it: "Annulla" },
  next: { en: "Next", it: "Avanti" },
  progress: { en: "<1> of <2>", it: "<1> di <2>" },
  save: { en: "Save", it: "Salva" },
};
