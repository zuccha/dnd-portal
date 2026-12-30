import { Dialog, Input, Portal, VStack } from "@chakra-ui/react";
import { useState } from "react";
import ResourceLinkSearchDialog from "~/app/body/resource-modules/resource-link-search-dialog";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { useActiveSourceReferenceResources } from "~/models/catalogue/catalogue";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import { serializeResourceLink } from "~/models/resources/resource-link";
import Button from "~/ui/button";
import Field from "~/ui/field";
import RichTextTextareaField from "~/ui/rich-text-textarea-field";

//------------------------------------------------------------------------------
// Inventory Item Editor Props
//------------------------------------------------------------------------------

type InventoryItemEditorProps = {
  item: ComputedCharacterSheet["inventory"]["items"][number];
  onClose: () => void;
  onSave: (name: string | null, notes: string) => void;
};

//------------------------------------------------------------------------------
// Inventory Item Editor
//------------------------------------------------------------------------------

export default function InventoryItemEditor({ item, onClose, onSave }: InventoryItemEditorProps) {
  const { lang, t } = useI18nLangContext(labels);
  const resources = useActiveSourceReferenceResources();
  const [name, setName] = useState(item.name ?? "");
  const [notes, setNotes] = useState(item.notes);
  const customName = name.trim() || null;
  const originalName = item.resource?.name[lang] || t("unnamed");
  const [link, setLink] = useState<{ fallback: string; insert: (text: string) => void }>();
  return (
    <Dialog.Root
      open
      placement="center"
      size="xl"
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
              <VStack align="stretch" gap={3}>
                <Field label={t("name")}>
                  <Input
                    size="sm"
                    placeholder={originalName}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </Field>
                <RichTextTextareaField
                  id="inventory-item-notes"
                  aria-label={t("notes")}
                  label={t("notes")}
                  placeholder={t("notes")}
                  value={notes}
                  onValueChange={setNotes}
                  rows={10}
                  size="sm"
                  allowMetricImperial={false}
                  onLinkRequest={(insert, fallback) => setLink({ fallback, insert })}
                />
              </VStack>
              {link && (
                <ResourceLinkSearchDialog
                  open
                  resources={resources}
                  initialQuery={link.fallback}
                  onOpenChange={(open) => {
                    if (!open) setLink(undefined);
                  }}
                  onSelect={(resource) =>
                    link.insert(serializeResourceLink(resource, link.fallback))
                  }
                />
              )}
            </Dialog.Body>
            <Dialog.Footer>
              <Button variant="ghost" onClick={onClose}>
                {t("cancel")}
              </Button>
              <Button
                disabled={customName === item.name && notes === item.notes}
                onClick={() => {
                  onSave(customName, notes);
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
  edit: { en: "Edit inventory item", it: "Modifica voce dell’inventario" },
  name: { en: "Custom name", it: "Nome personalizzato" },
  notes: { en: "Notes", it: "Note" },
  save: { en: "Save", it: "Salva" },
  unnamed: { en: "<Unnamed>", it: "<Senza Nome>" },
};
