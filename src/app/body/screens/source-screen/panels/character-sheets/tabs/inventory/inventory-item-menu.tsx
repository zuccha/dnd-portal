import { IconButton, Menu, Portal } from "@chakra-ui/react";
import { EllipsisIcon } from "lucide-react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";

//------------------------------------------------------------------------------
// Inventory Item Menu Props
//------------------------------------------------------------------------------

type InventoryItemMenuProps = {
  label: string;
  onEdit: () => void;
  onEquip?: () => void;
  onUnequip?: () => void;
  onMove?: () => void;
  onRemove: () => void;
};

//------------------------------------------------------------------------------
// Inventory Item Menu
//------------------------------------------------------------------------------

export default function InventoryItemMenu({
  label,
  onEdit,
  onEquip,
  onUnequip,
  onMove,
  onRemove,
}: InventoryItemMenuProps) {
  const { t } = useI18nLangContext(labels);
  return (
    <Menu.Root lazyMount positioning={{ placement: "bottom-end" }}>
      <Menu.Trigger asChild>
        <IconButton
          size="2xs"
          variant="ghost"
          cursor="pointer"
          aria-label={`${t("actions")}: ${label}`}
        >
          <EllipsisIcon />
        </IconButton>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content>
            <Menu.Item cursor="pointer" value="edit" onSelect={onEdit}>
              {t("edit")}
            </Menu.Item>
            {onEquip && (
              <Menu.Item cursor="pointer" value="equip" onSelect={onEquip}>
                {t(onUnequip ? "change" : "equip")}
              </Menu.Item>
            )}
            {onUnequip && (
              <Menu.Item cursor="pointer" value="unequip" onSelect={onUnequip}>
                {t("unequip")}
              </Menu.Item>
            )}
            {onMove && (
              <Menu.Item cursor="pointer" value="move" onSelect={onMove}>
                {t("move")}
              </Menu.Item>
            )}
            <Menu.Item cursor="pointer" value="remove" onSelect={onRemove}>
              {t("remove")}
            </Menu.Item>
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  actions: { en: "Actions", it: "Azioni" },
  change: { en: "Change equipment slots", it: "Modifica equipaggiamento" },
  edit: { en: "Edit", it: "Modifica" },
  equip: { en: "Equip", it: "Equipaggia" },
  move: { en: "Move", it: "Sposta" },
  remove: { en: "Remove", it: "Rimuovi" },
  unequip: { en: "Unequip", it: "Disequipaggia" },
};
