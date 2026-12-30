import { Checkbox, Dialog, Portal, Text, VStack } from "@chakra-ui/react";
import { useState } from "react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import Button from "~/ui/button";
import Search from "~/ui/search";
import { normalizeString } from "~/utils/string";

//------------------------------------------------------------------------------
// Equipment Assignment Dialog Props
//------------------------------------------------------------------------------

type EquipmentAssignmentDialogProps = {
  assignment: { itemId: string } | { slotId: string };
  inventory: ComputedCharacterSheet["inventory"];
  names: Map<string, string>;
  onClose: () => void;
  onSave: (id: string, slots: string[]) => void;
  slots: { id: string; label: string }[];
};

//------------------------------------------------------------------------------
// Equipment Assignment Dialog
//------------------------------------------------------------------------------

export default function EquipmentAssignmentDialog({
  assignment,
  inventory,
  names,
  onClose,
  onSave,
  slots,
}: EquipmentAssignmentDialogProps) {
  const { lang, t } = useI18nLangContext(labels);
  const slotId = "slotId" in assignment ? assignment.slotId : undefined;
  const [id, setId] = useState("itemId" in assignment ? assignment.itemId : undefined);
  const item = inventory.items.find((entry) => entry.id === id);
  const [selected, setSelected] = useState(item?.equipped_slots ?? []);
  const title = slotId ? slots.find((slot) => slot.id === slotId)?.label : id && names.get(id);
  const options = slotId
    ? inventory.items
        .filter((entry) => entry.quantity > 0 && !entry.active_slots.includes(slotId))
        .map((entry) => {
          const path =
            inventory.groups.find((group) => group.id === entry.container_id)?.path ?? [];
          const location = path.map((key) => names.get(key)).join(" ▸ ");
          const assigned = slots
            .filter((slot) => entry.active_slots.includes(slot.id))
            .map((slot) => slot.label)
            .join(", ");
          return {
            label: [names.get(entry.id), location, assigned].filter(Boolean).join(" · "),
            value: entry.id,
          };
        })
        .sort((a, b) => a.label.localeCompare(b.label, lang))
    : [];
  const changed =
    !!item &&
    (slotId ||
      item.equipped_slots.length !== selected.length ||
      selected.some((key) => !item.equipped_slots.includes(key)));
  return (
    <Dialog.Root
      open
      placement="center"
      scrollBehavior="inside"
      size="sm"
      onOpenChange={({ open }) => {
        if (!open) onClose();
      }}
    >
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content>
            <Dialog.Header>
              <Dialog.Title>{title}</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              {slotId ? (
                <Search
                  withinDialog
                  size="sm"
                  aria-label={t("search")}
                  placeholder={t("search")}
                  emptyLabel={t("empty")}
                  options={options}
                  onFilter={(o, q) => normalizeString(o.label).includes(normalizeString(q))}
                  value={id}
                  onValueChange={setId}
                />
              ) : (
                <VStack align="stretch" gap={2}>
                  {!slots.length && <Text color="fg.muted">{t("noSlots")}</Text>}
                  {slots.map((slot) => (
                    <Checkbox.Root
                      key={slot.id}
                      size="sm"
                      cursor="pointer"
                      checked={selected.includes(slot.id)}
                      onCheckedChange={({ checked }) =>
                        setSelected((prev) =>
                          checked ? [...prev, slot.id] : prev.filter((key) => key !== slot.id),
                        )
                      }
                    >
                      <Checkbox.HiddenInput />
                      <Checkbox.Control>
                        <Checkbox.Indicator />
                      </Checkbox.Control>
                      <Checkbox.Label>{slot.label}</Checkbox.Label>
                    </Checkbox.Root>
                  ))}
                </VStack>
              )}
            </Dialog.Body>
            <Dialog.Footer>
              <Button variant="ghost" onClick={onClose}>
                {t("cancel")}
              </Button>
              <Button
                disabled={!changed}
                onClick={() => {
                  if (item) onSave(item.id, slotId ? [...item.equipped_slots, slotId] : selected);
                }}
              >
                {t(!slotId && item?.equipped_slots.length ? "save" : "equip")}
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
  empty: { en: "No available items", it: "Nessun elemento disponibile" },
  equip: { en: "Equip", it: "Equipaggia" },
  noSlots: { en: "No equipment slots", it: "Nessuna area di equipaggiamento" },
  save: { en: "Save", it: "Salva" },
  search: { en: "Search inventory...", it: "Cerca nell'inventario..." },
};
