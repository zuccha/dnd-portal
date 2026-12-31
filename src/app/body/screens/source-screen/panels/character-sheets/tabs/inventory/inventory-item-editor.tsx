import { Dialog, HStack, Input, Portal, Text, VStack } from "@chakra-ui/react";
import { useState } from "react";
import ResourceLinkSearchDialog from "~/app/body/resource-modules/resource-link-search-dialog";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { useActiveSourceReferenceResources } from "~/models/catalogue/catalogue";
import type { CharacterSheet } from "~/models/character-sheets/character-sheet";
import { resolveChoices } from "~/models/character-sheets/choices/resolve";
import type { SheetCatalogue } from "~/models/character-sheets/choices/resources";
import type { Answers } from "~/models/character-sheets/choices/schema";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import { collectArmor } from "~/models/character-sheets/sources/armor";
import { serializeResourceLink } from "~/models/resources/resource-link";
import Button from "~/ui/button";
import Field from "~/ui/field";
import RichTextTextareaField from "~/ui/rich-text-textarea-field";
import ChoiceFields from "../../components/choice-fields";

//------------------------------------------------------------------------------
// Inventory Item Editor Props
//------------------------------------------------------------------------------

type InventoryItemEditorProps = {
  catalogue: SheetCatalogue;
  character: CharacterSheet;
  item: ComputedCharacterSheet["inventory"]["items"][number];
  onClose: () => void;
  onSave: (name: string | null, notes: string, quantity: number, choices?: Answers) => void;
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
  const [name, setName] = useState(item.name ?? "");
  const [notes, setNotes] = useState(item.notes);
  const [choices, setChoices] = useState(item.choices);
  const answers = item.resource?.choices.length
    ? resolveChoices(
        item.resource.choices,
        choices ?? {},
        character.levels.length,
        catalogue,
        character.illumination,
        collectArmor(character, catalogue),
      ).answers
    : [];
  const [amount, setAmount] = useState("1");
  const quantity = item.quantity > 1 ? Number(amount) : item.quantity;
  const valid =
    item.quantity <= 1 ||
    (Number.isSafeInteger(quantity) && quantity >= 1 && quantity <= item.quantity);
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
                {item.quantity > 1 && (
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
                disabled={
                  !valid ||
                  answers.some((a) => a.status === "invalid" || a.status === "incomplete") ||
                  (customName === item.name && notes === item.notes && choices === item.choices)
                }
                onClick={() => {
                  onSave(customName, notes, quantity, choices);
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
  apply: { en: "Apply to", it: "Applica a" },
  cancel: { en: "Cancel", it: "Annulla" },
  edit: { en: "Edit inventory item", it: "Modifica voce dell’inventario" },
  name: { en: "Custom name", it: "Nome personalizzato" },
  notes: { en: "Notes", it: "Note" },
  of: { en: "of", it: "di" },
  save: { en: "Save", it: "Salva" },
  unnamed: { en: "<Unnamed>", it: "<Senza Nome>" },
};
