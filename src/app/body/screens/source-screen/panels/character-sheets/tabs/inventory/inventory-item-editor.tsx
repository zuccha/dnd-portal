import { Dialog, Grid, HStack, Input, Portal, Text, VStack } from "@chakra-ui/react";
import { useState } from "react";
import ResourceLinkSearchDialog from "~/app/body/resource-modules/resource-link-search-dialog";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { useActiveSourceReferenceResources } from "~/models/catalogue/catalogue";
import type { CharacterSheet } from "~/models/character-sheets/character-sheet";
import { resolveChoices } from "~/models/character-sheets/choices/resolve";
import type { SheetCatalogue } from "~/models/character-sheets/choices/resources";
import type { Answers } from "~/models/character-sheets/choices/schema";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import { equipment } from "~/models/character-sheets/inventory";
import { collectArmor } from "~/models/character-sheets/sources/armor";
import { serializeResourceLink } from "~/models/resources/resource-link";
import Button from "~/ui/button";
import Field from "~/ui/field";
import RichTextTextareaField from "~/ui/rich-text-textarea-field";
import Search from "~/ui/search";
import { normalizeString } from "~/utils/string";
import ChoiceFields from "../../components/choice-fields";

//------------------------------------------------------------------------------
// Inventory Item Editor Props
//------------------------------------------------------------------------------

type InventoryItemEditorProps = {
  catalogue: SheetCatalogue;
  character: CharacterSheet;
  item?: ComputedCharacterSheet["inventory"]["items"][number];
  onClose: () => void;
  onSave: (
    values: Pick<
      CharacterSheet["inventory"]["items"][number],
      "choices" | "equipment_id" | "name" | "notes" | "quantity"
    >,
  ) => void;
};

//------------------------------------------------------------------------------
// Inventory Item Editor
//------------------------------------------------------------------------------

export default function InventoryItemEditor({
  catalogue,
  character,
  item,
  onClose,
  onSave,
}: InventoryItemEditorProps) {
  const { lang, t } = useI18nLangContext(labels);
  const resources = useActiveSourceReferenceResources();
  const [id, setId] = useState(item?.equipment_id);
  const [name, setName] = useState(item?.name ?? "");
  const [notes, setNotes] = useState(item?.notes ?? "");
  const [choices, setChoices] = useState<Answers | undefined>(item?.choices);
  const resource = id ? equipment(id, catalogue) : undefined;
  const answers = resource?.choices.length
    ? resolveChoices(
        resource.choices,
        choices ?? {},
        character.levels.length,
        catalogue,
        character.illumination,
        collectArmor(character, catalogue),
      ).answers
    : [];
  const [amount, setAmount] = useState("1");
  const quantity = item && item.quantity <= 1 ? item.quantity : Number(amount);
  const valid =
    amount !== "" &&
    Number.isSafeInteger(quantity) &&
    quantity >= 0 &&
    (!item || item.quantity <= 1 || (quantity >= 1 && quantity <= item.quantity));
  const customName = name.trim() || null;
  const originalName = resource?.name[lang] || (id ? t("unnamed") : t("name"));
  const [link, setLink] = useState<{ fallback: string; insert: (text: string) => void }>();
  return (
    <Dialog.Root
      open
      placement="center"
      size={item ? "md" : "lg"}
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
              <Dialog.Title>{t(item ? "edit" : "title")}</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              <VStack align="stretch" gap={3}>
                {!item && (
                  <Grid templateColumns="minmax(0, 1fr) auto" gap={2}>
                    <Field label={t("equipment")}>
                      <Search
                        withinDialog
                        size="sm"
                        aria-label={t("equipment")}
                        emptyLabel={t("empty")}
                        options={resources
                          .filter(
                            (r) =>
                              !r.is_abstract &&
                              (r.kind === "armor" ||
                                r.kind === "weapon" ||
                                r.kind === "item" ||
                                r.kind === "tool"),
                          )
                          .map((r) => ({ label: r.name[lang] || t("unnamed"), value: r.id }))
                          .sort((a, b) => a.label.localeCompare(b.label, lang))}
                        placeholder={t("search")}
                        onFilter={(o, q) => normalizeString(o.label).includes(normalizeString(q))}
                        value={id}
                        onValueChange={(next) => {
                          if (next !== id) setChoices(undefined);
                          setId(next);
                        }}
                      />
                    </Field>
                    <Field label={t("quantity")}>
                      <Input
                        size="sm"
                        type="number"
                        w={24}
                        step={1}
                        aria-invalid={!valid}
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                      />
                    </Field>
                  </Grid>
                )}
                {item && item.quantity > 1 && (
                  <Field label={t("apply")}>
                    <HStack>
                      <Input
                        size="sm"
                        type="number"
                        w={24}
                        min={1}
                        max={item.quantity}
                        aria-invalid={!valid}
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                      />
                      <Text>
                        {t("of")} {item.quantity}
                      </Text>
                    </HStack>
                  </Field>
                )}
                <Field label={t("name")}>
                  <Input
                    size="sm"
                    placeholder={originalName}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </Field>
                <ChoiceFields
                  answers={answers}
                  resources={resources}
                  catalogue={catalogue}
                  onChange={(key, selected) => setChoices({ ...choices, [key]: selected })}
                />
                <RichTextTextareaField
                  id="inventory-item-notes"
                  aria-label={t("notes")}
                  label={t("notes")}
                  placeholder={t("notes")}
                  value={notes}
                  onValueChange={setNotes}
                  rows={6}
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
                disabled={
                  !id ||
                  !valid ||
                  answers.some((a) => a.status === "invalid" || a.status === "incomplete") ||
                  (item &&
                    customName === item.name &&
                    notes === item.notes &&
                    choices === item.choices)
                }
                onClick={() => {
                  if (!id) return;
                  onSave({ choices, equipment_id: id, name: customName, notes, quantity });
                  onClose();
                }}
              >
                {t(item ? "save" : "add")}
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
  apply: { en: "Apply to", it: "Applica a" },
  cancel: { en: "Cancel", it: "Annulla" },
  edit: { en: "Edit inventory item", it: "Modifica voce dell’inventario" },
  empty: { en: "No equipment found", it: "Nessun equipaggiamento trovato" },
  equipment: { en: "Equipment", it: "Equipaggiamento" },
  name: { en: "Custom name", it: "Nome personalizzato" },
  notes: { en: "Notes", it: "Note" },
  of: { en: "of", it: "di" },
  quantity: { en: "Quantity", it: "Quantità" },
  save: { en: "Save", it: "Salva" },
  search: { en: "Search equipment...", it: "Cerca equipaggiamento..." },
  title: { en: "Add equipment", it: "Aggiungi equipaggiamento" },
  unnamed: { en: "<Unnamed>", it: "<Senza Nome>" },
};
