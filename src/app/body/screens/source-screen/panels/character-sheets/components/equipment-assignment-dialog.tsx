import { Checkbox, Dialog, Portal, Text, VStack } from "@chakra-ui/react";
import { useState } from "react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import Button from "~/ui/button";

//------------------------------------------------------------------------------
// Equipment Assignment Dialog Props
//------------------------------------------------------------------------------

type EquipmentAssignmentDialogProps = {
  items: ComputedCharacterSheet["inventory"]["items"];
  names: Map<string, string>;
  needed: number;
  onClose: () => void;
  onSave: (ids: string[]) => void;
};

//------------------------------------------------------------------------------
// Equipment Assignment Dialog
//------------------------------------------------------------------------------

export default function EquipmentAssignmentDialog({
  items,
  names,
  needed,
  onClose,
  onSave,
}: EquipmentAssignmentDialogProps) {
  const { t } = useI18nLangContext(labels);
  const [selected, setSelected] = useState(() =>
    items
      .filter(
        (item) =>
          items.reduce((sum, i) => sum + i.equipment_cost, 0) - item.equipment_cost < needed,
      )
      .map((i) => i.id),
  );
  const freed = items.reduce(
    (sum, i) => (selected.includes(i.id) ? sum + i.equipment_cost : sum),
    0,
  );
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
              <Dialog.Title>{t("title")}</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              <VStack align="stretch">
                <Text>
                  {t("required")}: {needed}
                </Text>
                {items.map((item) => (
                  <Checkbox.Root
                    key={item.id}
                    cursor="pointer"
                    checked={selected.includes(item.id)}
                    onCheckedChange={({ checked }) =>
                      setSelected((prev) =>
                        checked ? [...prev, item.id] : prev.filter((id) => id !== item.id),
                      )
                    }
                  >
                    <Checkbox.HiddenInput />
                    <Checkbox.Control>
                      <Checkbox.Indicator />
                    </Checkbox.Control>
                    <Checkbox.Label>
                      {names.get(item.id)} ({item.equipment_cost})
                    </Checkbox.Label>
                  </Checkbox.Root>
                ))}
              </VStack>
            </Dialog.Body>
            <Dialog.Footer>
              <Button variant="ghost" onClick={onClose}>
                {t("cancel")}
              </Button>
              <Button disabled={freed < needed} onClick={() => onSave(selected)}>
                {t("equip")}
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
  equip: { en: "Equip", it: "Equipaggia" },
  required: { en: "Slots to free", it: "Posti da liberare" },
  title: { en: "Choose items to unequip", it: "Scegli cosa disequipaggiare" },
};
