import { Dialog, Input, Portal, Switch, VStack } from "@chakra-ui/react";
import { useState } from "react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { CharacterSheet } from "~/models/character-sheets/character-sheet";
import Button from "~/ui/button";
import Field from "~/ui/field";

//------------------------------------------------------------------------------
// Inventory Container Editor Props
//------------------------------------------------------------------------------

type InventoryContainerEditorProps = {
  container?: CharacterSheet["inventory"]["containers"][number];
  onClose: () => void;
  onSave: (name: string, carried: boolean) => void;
};

//------------------------------------------------------------------------------
// Inventory Container Editor
//------------------------------------------------------------------------------

export default function InventoryContainerEditor({
  container,
  onClose,
  onSave,
}: InventoryContainerEditorProps) {
  const { t } = useI18nLangContext(labels);
  const [name, setName] = useState(container?.name ?? "");
  const [carried, setCarried] = useState(container?.carried ?? true);
  return (
    <Dialog.Root
      open
      placement="center"
      onOpenChange={({ open }) => {
        if (!open) onClose();
      }}
    >
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content>
            <Dialog.Header>
              <Dialog.Title>{t(container ? "edit" : "add")}</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              <VStack align="stretch" gap={3}>
                <Field label={t("name")}>
                  <Input size="sm" value={name} onChange={(e) => setName(e.target.value)} />
                </Field>
                <Switch.Root
                  cursor="pointer"
                  size="sm"
                  checked={carried}
                  onCheckedChange={({ checked }) => setCarried(checked)}
                >
                  <Switch.HiddenInput />
                  <Switch.Control />
                  <Switch.Label>{t("carried")}</Switch.Label>
                </Switch.Root>
              </VStack>
            </Dialog.Body>
            <Dialog.Footer>
              <Button variant="ghost" onClick={onClose}>
                {t("cancel")}
              </Button>
              <Button
                disabled={!name.trim()}
                onClick={() => {
                  onSave(name.trim(), carried);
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
  add: { en: "Add virtual container", it: "Aggiungi contenitore virtuale" },
  cancel: { en: "Cancel", it: "Annulla" },
  carried: { en: "Carried", it: "Trasportato" },
  edit: { en: "Edit virtual container", it: "Modifica contenitore virtuale" },
  name: { en: "Name", it: "Nome" },
  save: { en: "Save", it: "Salva" },
};
