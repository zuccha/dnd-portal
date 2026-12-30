import { Dialog, Input, Portal, VStack } from "@chakra-ui/react";
import { useState } from "react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { useActiveSourceReferenceResources } from "~/models/catalogue/catalogue";
import Button from "~/ui/button";
import Field from "~/ui/field";
import Search from "~/ui/search";
import { normalizeString } from "~/utils/string";

//------------------------------------------------------------------------------
// Add Inventory Item Dialog Props
//------------------------------------------------------------------------------

type AddInventoryItemDialogProps = {
  onAdd: (equipmentId: string, quantity: number) => void;
  onClose: () => void;
};

//------------------------------------------------------------------------------
// Add Inventory Item Dialog
//------------------------------------------------------------------------------

export default function AddInventoryItemDialog({ onAdd, onClose }: AddInventoryItemDialogProps) {
  const { lang, t } = useI18nLangContext(labels);
  const resources = useActiveSourceReferenceResources();
  const [id, setId] = useState<string>();
  const [quantity, setQuantity] = useState("1");
  const options = resources
    .filter(
      (r) =>
        !r.is_abstract &&
        (r.kind === "armor" || r.kind === "weapon" || r.kind === "item" || r.kind === "tool"),
    )
    .map((r) => ({ label: r.name[lang] || t("unnamed"), value: r.id }))
    .sort((a, b) => a.label.localeCompare(b.label, lang));
  const count = Number(quantity);
  const valid = Number.isSafeInteger(count) && count > 0;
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
              <Dialog.Title>{t("title")}</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              <VStack align="stretch" gap={3}>
                <Field label={t("equipment")}>
                  <Search
                    withinDialog
                    size="sm"
                    aria-label={t("equipment")}
                    emptyLabel={t("empty")}
                    options={options}
                    placeholder={t("search")}
                    onFilter={(o, q) => normalizeString(o.label).includes(normalizeString(q))}
                    value={id}
                    onValueChange={setId}
                  />
                </Field>
                <Field label={t("quantity")}>
                  <Input
                    size="sm"
                    type="number"
                    min={1}
                    step={1}
                    aria-invalid={!valid}
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                  />
                </Field>
              </VStack>
            </Dialog.Body>
            <Dialog.Footer>
              <Button variant="ghost" onClick={onClose}>
                {t("cancel")}
              </Button>
              <Button
                disabled={!id || !valid}
                onClick={() => {
                  if (id && valid) onAdd(id, count);
                }}
              >
                {t("add")}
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
  add: { en: "Add", it: "Aggiungi" },
  cancel: { en: "Cancel", it: "Annulla" },
  empty: { en: "No equipment found", it: "Nessun equipaggiamento trovato" },
  equipment: { en: "Equipment", it: "Equipaggiamento" },
  quantity: { en: "Quantity", it: "Quantità" },
  search: { en: "Search equipment...", it: "Cerca equipaggiamento..." },
  title: { en: "Add equipment", it: "Aggiungi equipaggiamento" },
  unnamed: { en: "<Unnamed>", it: "<Senza Nome>" },
};
