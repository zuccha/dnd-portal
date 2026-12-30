import { chakra, IconButton, Menu, Portal, Span, VStack } from "@chakra-ui/react";
import { EllipsisIcon } from "lucide-react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { useFormatGrams } from "~/measures/weight";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import { armorStore } from "~/models/resources/equipment/armors/armor-store";
import { itemStore } from "~/models/resources/equipment/items/item-store";
import { toolStore } from "~/models/resources/equipment/tools/tool-store";
import { weaponStore } from "~/models/resources/equipment/weapons/weapon-store";
import type { LocalizedResourceUnion } from "~/models/resources/resource-union";
import SheetDescription from "../../components/sheet-description";
import SheetNumberInput from "../../components/sheet-number-input";

//------------------------------------------------------------------------------
// Inventory Item Row Props
//------------------------------------------------------------------------------

type InventoryItemRowProps = {
  item: ComputedCharacterSheet["inventory"]["items"][number] & { label: string };
  onEdit: () => void;
  onQuantityChange: (quantity: number) => void;
  onRemove: () => void;
  onToggle: () => void;
  open: boolean;
};

//------------------------------------------------------------------------------
// Inventory Item Row
//------------------------------------------------------------------------------

export default function InventoryItemRow(props: InventoryItemRowProps) {
  switch (props.item.resource?.kind) {
    case "armor":
      return <ArmorRow {...props} />;
    case "weapon":
      return <WeaponRow {...props} />;
    case "item":
      return <ItemRow {...props} />;
    case "tool":
      return <ToolRow {...props} />;
    default:
      return <Row {...props} />;
  }
}

//------------------------------------------------------------------------------
// Armor Row
//------------------------------------------------------------------------------

function ArmorRow(props: InventoryItemRowProps) {
  const resource = useArmor(props.item.equipment_id);
  return <Row {...props} resource={resource} />;
}

//------------------------------------------------------------------------------
// Weapon Row
//------------------------------------------------------------------------------

function WeaponRow(props: InventoryItemRowProps) {
  const resource = useWeapon(props.item.equipment_id);
  return <Row {...props} resource={resource} />;
}

//------------------------------------------------------------------------------
// Item Row
//------------------------------------------------------------------------------

function ItemRow(props: InventoryItemRowProps) {
  const resource = useItem(props.item.equipment_id);
  return <Row {...props} resource={resource} />;
}

//------------------------------------------------------------------------------
// Tool Row
//------------------------------------------------------------------------------

function ToolRow(props: InventoryItemRowProps) {
  const resource = useTool(props.item.equipment_id);
  return <Row {...props} resource={resource} />;
}

//------------------------------------------------------------------------------
// Localized Equipment
//------------------------------------------------------------------------------

type LocalizedEquipment = Extract<
  LocalizedResourceUnion,
  { kind: "weapon" | "armor" | "item" | "tool" }
>;

//------------------------------------------------------------------------------
// Row Props
//------------------------------------------------------------------------------

type RowProps = InventoryItemRowProps & { resource?: LocalizedEquipment };

//------------------------------------------------------------------------------
// Row
//------------------------------------------------------------------------------

function Row({ item, onEdit, onQuantityChange, onRemove, onToggle, open, resource }: RowProps) {
  const { t } = useI18nLangContext(labels);
  const formatWeight = useFormatGrams();
  const { label, notes, quantity, weight_g } = item;
  const summary =
    resource?.kind === "armor" && resource.armor_class.value
      ? `${t("ac")} ${resource.armor_class.value}`
      : resource?.kind === "weapon"
        ? resource.damage.value
        : "";
  const expandable = !!(resource || notes);
  return (
    <>
      <chakra.tr
        bg="bg.panel"
        borderWidth="thin"
        cursor={expandable ? "pointer" : undefined}
        onClick={expandable ? onToggle : undefined}
      >
        <chakra.td
          w="1%"
          px={0}
          py={2}
          textAlign="center"
          cursor="text"
          onClick={(event) => event.stopPropagation()}
        >
          <SheetNumberInput
            size="sm"
            w="full"
            label={`${t("quantity")}: ${label}`}
            value={quantity}
            onValueChange={onQuantityChange}
          />
        </chakra.td>
        <chakra.td py={2} fontWeight="semibold" overflowWrap="anywhere">
          {expandable ? (
            <chakra.button textAlign="start" cursor="pointer" type="button" aria-expanded={open}>
              {label}
              {summary && (
                <Span color="fg.muted" fontWeight="normal">
                  {" "}
                  [{summary}]
                </Span>
              )}
            </chakra.button>
          ) : (
            label
          )}
        </chakra.td>
        <chakra.td px={3} py={2} textAlign="end" whiteSpace="nowrap" w="1%">
          {weight_g === null ? "—" : formatWeight(weight_g)}
        </chakra.td>
        <chakra.td w="1%" pe={2} cursor="default" onClick={(event) => event.stopPropagation()}>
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
                  <Menu.Item cursor="pointer" value="remove" onSelect={onRemove}>
                    {t("remove")}
                  </Menu.Item>
                </Menu.Content>
              </Menu.Positioner>
            </Portal>
          </Menu.Root>
        </chakra.td>
      </chakra.tr>
      {open && expandable && (
        <chakra.tr bg="bg.panel" borderWidth="thin">
          <chakra.td colSpan={4} px={4}>
            <VStack align="stretch" gap={3} p={3}>
              {resource && <SheetDescription unpadded text={equipmentDetails(resource)} />}
              {(resource?.description || notes) && (
                <SheetDescription
                  unpadded
                  text={[resource?.description, notes].filter(Boolean).join("\n")}
                />
              )}
            </VStack>
          </chakra.td>
        </chakra.tr>
      )}
    </>
  );
}

//------------------------------------------------------------------------------
// Equipment Details
//------------------------------------------------------------------------------

function equipmentDetails(resource: LocalizedEquipment) {
  const rows = [[resource.cost, resource.weight]];
  if (resource.container)
    rows.push([resource.container.capacity, resource.container.weight_multiplier]);
  switch (resource.kind) {
    case "armor":
      rows.push([resource.armor_class], [resource.requirements], [resource.stealth]);
      break;
    case "weapon":
      rows.push(
        [resource.damage, resource.damage_versatile],
        [resource.properties],
        [resource.range, resource.ammunition],
      );
      break;
    case "tool":
      rows.push([resource.ability]);
      break;
    case "item":
      rows.push(
        resource.is_consumable
          ? [resource.usage_count, resource.consumable_status]
          : [resource.usage_count],
      );
      break;
  }
  return [
    `[[${resource.kind}:${resource.id}:${resource.name}]]`,
    resource.descriptor && `__${resource.descriptor}__`,
    ...rows.map((fields) =>
      fields
        .filter((field) => field.value)
        .map((field) => `**${field.label}:** ${field.value}`)
        .join(" · "),
    ),
  ]
    .filter(Boolean)
    .join("\n");
}

//------------------------------------------------------------------------------
// Equipment Hooks
//------------------------------------------------------------------------------

const { useLocalizedResource: useArmor } = armorStore;
const { useLocalizedResource: useItem } = itemStore;
const { useLocalizedResource: useTool } = toolStore;
const { useLocalizedResource: useWeapon } = weaponStore;

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  ac: { en: "AC", it: "CA" },
  actions: { en: "Actions", it: "Azioni" },
  edit: { en: "Edit", it: "Modifica" },
  quantity: { en: "Quantity", it: "Quantità" },
  remove: { en: "Remove", it: "Rimuovi" },
};
