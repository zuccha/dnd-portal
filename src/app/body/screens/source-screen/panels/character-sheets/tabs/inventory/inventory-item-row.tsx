import { chakra, Span, VStack } from "@chakra-ui/react";
import { LinkIcon } from "lucide-react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { useFormatGrams } from "~/measures/weight";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import { armorStore } from "~/models/resources/equipment/armors/armor-store";
import type { Equipment } from "~/models/resources/equipment/equipment";
import { itemStore } from "~/models/resources/equipment/items/item-store";
import { toolStore } from "~/models/resources/equipment/tools/tool-store";
import { weaponStore } from "~/models/resources/equipment/weapons/weapon-store";
import type { ResourceLocalizationContext } from "~/models/resources/localized-resource";
import type { LocalizedResourceUnion } from "~/models/resources/resource-union";
import { useTranslateEquipmentArea } from "~/models/types/equipment-area";
import type { Palette } from "~/utils/palette";
import BenefitCounters from "../../components/benefit-counters";
import ChoiceDescription from "../../components/choice-description";
import { equipmentIcon } from "../../components/equipment-area-icons";
import SheetBenefits from "../../components/sheet-benefits";
import SheetDescription from "../../components/sheet-description";
import SheetIconCheckbox from "../../components/sheet-icon-checkbox";
import SheetNumberInput from "../../components/sheet-number-input";
import InventoryItemMenu from "./inventory-item-menu";
import type { ComponentProps, ReactNode } from "react";

//------------------------------------------------------------------------------
// Inventory Item Row Props
//------------------------------------------------------------------------------

type InventoryItemRowProps = {
  onChange: ComponentProps<typeof SheetBenefits>["onChange"];
  drop?: ComponentProps<typeof chakra.tr>;
  handle?: ReactNode;
  item: ComputedCharacterSheet["inventory"]["items"][number] & { label: string };
  onEdit: () => void;
  canAttune: boolean;
  onAttune: (active: boolean) => void;
  canEquip: boolean;
  onEquip: () => void;
  onUnequip: () => void;
  onMove: () => void;
  onQuantityChange: (quantity: number) => void;
  onRemove: () => void;
  onToggle: () => void;
  open: boolean;
  palette: Palette;
};

//------------------------------------------------------------------------------
// Inventory Item Row
//------------------------------------------------------------------------------

export default function InventoryItemRow(props: InventoryItemRowProps) {
  switch (props.item.resource?.kind) {
    case "armor":
      return <ArmorRow {...props} equipment={props.item.resource} />;
    case "weapon":
      return <WeaponRow {...props} equipment={props.item.resource} />;
    case "item":
      return <ItemRow {...props} equipment={props.item.resource} />;
    case "tool":
      return <ToolRow {...props} equipment={props.item.resource} />;
    default:
      return <Row {...props} />;
  }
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

function Row({
  onChange,
  drop,
  handle,
  item,
  onEdit,
  canAttune,
  onAttune,
  canEquip,
  onEquip,
  onUnequip,
  onMove,
  onQuantityChange,
  onRemove,
  onToggle,
  open,
  palette,
  resource,
}: RowProps) {
  const { lang, t } = useI18nLangContext(labels);
  const translateArea = useTranslateEquipmentArea(lang);
  const action = t(item.equipped ? "unequip" : "equip");
  const formatWeight = useFormatGrams();
  const { label, notes, quantity, weight_g } = item;
  const summary =
    resource?.kind === "armor" && resource.armor_class.value
      ? `${t("ac")} ${resource.armor_class.value}`
      : resource?.kind === "weapon"
        ? resource.damage.value
        : "";
  const locked = item.attuned || item.occupied || item.equipped;
  const shared = open ? Array.from(item.counters.values()).filter((counter) => counter.shared) : [];
  const expandable = !!(resource || notes);
  return (
    <>
      <chakra.tr
        bg="bg.panel"
        {...drop}
        borderWidth="thin"
        cursor={expandable ? "pointer" : undefined}
        onClick={expandable ? onToggle : undefined}
      >
        {handle && (
          <chakra.td w="1%" onClick={(e) => e.stopPropagation()}>
            {handle}
          </chakra.td>
        )}
        <chakra.td
          w="1%"
          px={0}
          py={2}
          textAlign="center"
          cursor={locked ? "default" : "text"}
          onClick={(event) => event.stopPropagation()}
        >
          <SheetNumberInput
            size="sm"
            w="full"
            label={`${t("quantity")}: ${label}`}
            max={item.initial_uses ? 1 : undefined}
            readOnly={locked}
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
        <chakra.td
          w="1%"
          ps={2}
          textAlign="center"
          cursor="default"
          onClick={(event) => event.stopPropagation()}
        >
          {(item.attunement_cost > 0 || item.attuned) && (
            <SheetIconCheckbox
              checked={item.attuned}
              disabled={!item.attuned && (!canAttune || !quantity)}
              icon={LinkIcon}
              label={item.attuned ? t("endAttunement") : `${t("attune")} (${item.attunement_cost})`}
              palette={palette}
              size="xs"
              onCheckedChange={onAttune}
            />
          )}
        </chakra.td>
        <chakra.td
          w="1%"
          ps={2}
          textAlign="center"
          cursor="default"
          onClick={(e) => e.stopPropagation()}
        >
          {(item.equipped || item.equipment_area) && (
            <SheetIconCheckbox
              checked={item.equipped}
              disabled={!item.equipped && (!canEquip || !quantity)}
              icon={equipmentIcon(item.equipment_area)}
              label={
                item.equipment_area ? `${action} · ${translateArea(item.equipment_area)}` : action
              }
              palette={palette}
              size="xs"
              onCheckedChange={(checked) => (checked ? onEquip() : onUnequip())}
            />
          )}
        </chakra.td>
        <chakra.td px={3} py={2} textAlign="end" whiteSpace="nowrap" w="1%">
          {item.resource?.weight == null ? "—" : formatWeight(weight_g)}
        </chakra.td>
        <chakra.td
          w="1%"
          textAlign="end"
          whiteSpace="nowrap"
          pe={2}
          cursor="default"
          onClick={(event) => event.stopPropagation()}
        >
          <InventoryItemMenu label={label} onEdit={onEdit} onMove={onMove} onRemove={onRemove} />
        </chakra.td>
      </chakra.tr>
      {open && expandable && (
        <chakra.tr bg="bg.panel" borderWidth="thin">
          <chakra.td colSpan={handle ? 7 : 6} px={4}>
            <VStack align="stretch" gap={0} divideY="thin">
              {resource && <SheetDescription text={equipmentDetails(resource)} />}
              {resource?.description && (
                <ChoiceDescription answers={item.answers} text={resource.description} />
              )}
              {shared.length > 0 && (
                <chakra.div px={3}>
                  <BenefitCounters counters={shared} onChange={onChange} palette={palette} />
                </chakra.div>
              )}
              {item.benefits && (
                <SheetBenefits
                  entries={item.benefits}
                  benefits={item.benefits}
                  choices={item.answers}
                  inventoryCounters={item.counters}
                  onChange={onChange}
                  palette={palette}
                />
              )}
              {notes && <SheetDescription text={notes} />}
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
// Equipment Rows
//------------------------------------------------------------------------------

function createEquipmentRow<E extends Equipment, C extends ResourceLocalizationContext>({
  localizeResource,
  useLocalizationContext,
}: {
  localizeResource: (equipment: E, context: C) => LocalizedEquipment;
  useLocalizationContext: (equipment: E) => C;
}) {
  return function EquipmentRow({ equipment, ...props }: InventoryItemRowProps & { equipment: E }) {
    const context = useLocalizationContext(equipment);
    const resource = localizeResource({ ...equipment, benefits: [] }, context);
    return <Row {...props} resource={resource} />;
  };
}

//------------------------------------------------------------------------------
// Row Components
//------------------------------------------------------------------------------

const ArmorRow = createEquipmentRow(armorStore);
const ItemRow = createEquipmentRow(itemStore);
const ToolRow = createEquipmentRow(toolStore);
const WeaponRow = createEquipmentRow(weaponStore);

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  ac: { en: "AC", it: "CA" },
  attune: { en: "Attune", it: "Entra in sintonia" },
  endAttunement: { en: "End attunement", it: "Interrompi sintonia" },
  equip: { en: "Equip", it: "Equipaggia" },
  unequip: { en: "Unequip", it: "Disequipaggia" },
  quantity: { en: "Quantity", it: "Quantità" },
};
