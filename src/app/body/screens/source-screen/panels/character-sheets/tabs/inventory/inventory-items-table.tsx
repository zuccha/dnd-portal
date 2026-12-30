import { chakra, Span } from "@chakra-ui/react";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { useFormatGrams } from "~/measures/weight";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import IconButton from "~/ui/icon-button";
import type { Palette } from "~/utils/palette";
import SheetGroupedTable from "../../components/sheet-grouped-table";
import InventoryItemRow from "./inventory-item-row";

//------------------------------------------------------------------------------
// Inventory Items Table Props
//------------------------------------------------------------------------------

type InventoryItemsTableProps = {
  byContainer: boolean;
  inventory: ComputedCharacterSheet["inventory"];
  onAdd: () => void;
  onEdit: (id: string) => void;
  onQuantityChange: (id: string, quantity: number) => void;
  onRemove: (id: string) => void;
  palette: Palette;
};

//------------------------------------------------------------------------------
// Inventory Items Table
//------------------------------------------------------------------------------

export default function InventoryItemsTable({
  byContainer,
  inventory,
  onAdd,
  onEdit,
  onQuantityChange,
  onRemove,
  palette,
}: InventoryItemsTableProps) {
  const { lang, t } = useI18nLangContext(labels);
  const formatWeight = useFormatGrams();
  const [expanded, setExpanded] = useState<string>();
  const { items, carried_weight_g: totalWeight, partial_weight: partial } = inventory;
  const entries = items
    .map((item) => ({
      ...item,
      kind: item.resource?.kind ?? "missing",
      label:
        item.name ||
        item.resource?.name[lang] ||
        (item.resource ? t("unnamed") : item.equipment_id),
    }))
    .sort((a, b) => a.label.localeCompare(b.label, lang));
  const names = new Map(entries.map((item) => [item.id, item.label]));
  const groups = byContainer
    ? inventory.groups.map((group) => {
        if (group.id && group.name) names.set(group.id, group.name);
        const limit = group.capacity;
        const capacity =
          typeof limit === "number"
            ? formatWeight(limit)
            : limit === "unlimited"
              ? "∞"
              : limit === "unspecified"
                ? "—"
                : null;
        const weight = formatWeight(group.weight_g);
        return {
          key: group.id ?? "root",
          over: typeof limit === "number" && group.weight_g > limit,
          rows: entries.filter((entry) => entry.container_id === group.id),
          title: (
            <Span>
              {!group.path.length && t("inventory")}
              {group.path.map((id, index) => (
                <Span key={id}>
                  {index > 0 && (
                    <Span fontSize="md" lineHeight={0.5} mx={1}>
                      ▸
                    </Span>
                  )}
                  {names.get(id)}
                </Span>
              ))}
              {!group.carried && ` · ${t("stored")}`}
            </Span>
          ),
          weight: `${group.partial ? "≥ " : ""}${weight}${capacity ? ` / ${capacity}` : ""}`,
        };
      })
    : categories
        .map((kind) => ({
          key: kind,
          over: false,
          rows: entries.filter((entry) => entry.kind === kind),
          title: t(kind),
          weight: t("weight"),
        }))
        .filter((group) => group.rows.length);
  return (
    <SheetGroupedTable
      actions={
        <IconButton
          Icon={PlusIcon}
          size="2xs"
          variant="ghost"
          cursor="pointer"
          label={t("add")}
          aria-label={t("add")}
          onClick={onAdd}
        />
      }
      title={t("inventory")}
      empty={t("empty")}
      footer={
        <chakra.div textAlign="end" px={3} fontSize="sm" fontWeight="semibold">
          {t(partial ? "partial" : "total")}: {formatWeight(totalWeight)}
        </chakra.div>
      }
    >
      {groups.length > 0 &&
        groups.map(({ key, over, rows, title, weight }, index) => (
          <chakra.tbody key={key}>
            {index > 0 && (
              <chakra.tr aria-hidden="true">
                <chakra.td colSpan={4} h={0.5} />
              </chakra.tr>
            )}
            <chakra.tr
              bg="bg.panel"
              borderWidth="thin"
              color="fg.muted"
              fontSize="xs"
              textTransform="uppercase"
            >
              <chakra.th scope="col" px={3} py={2} textAlign="center" fontWeight="normal">
                {t("quantity")}
              </chakra.th>
              <chakra.th
                scope="col"
                py={2}
                textAlign="start"
                fontWeight="bold"
                color={{ base: palette[800], _dark: palette[100] }}
              >
                {title}
              </chakra.th>
              <chakra.th
                scope="col"
                px={3}
                py={2}
                textAlign="end"
                whiteSpace="nowrap"
                color={over ? "fg.error" : undefined}
                fontWeight="normal"
              >
                {weight}
              </chakra.th>
              <chakra.th aria-hidden="true" />
            </chakra.tr>
            {!rows.length && (
              <chakra.tr bg="bg.panel" borderWidth="thin">
                <chakra.td colSpan={4} textAlign="center" color="fg.muted" py={2}>
                  —
                </chakra.td>
              </chakra.tr>
            )}
            {rows.map((item) => (
              <InventoryItemRow
                key={item.id}
                item={item}
                onEdit={() => onEdit(item.id)}
                onQuantityChange={(quantity) => onQuantityChange(item.id, quantity)}
                onRemove={() => onRemove(item.id)}
                open={expanded === item.id}
                onToggle={() => setExpanded(expanded === item.id ? undefined : item.id)}
              />
            ))}
          </chakra.tbody>
        ))}
    </SheetGroupedTable>
  );
}

//------------------------------------------------------------------------------
// Inventory Categories
//------------------------------------------------------------------------------

const categories = ["armor", "weapon", "item", "tool", "missing"] as const;

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  add: { en: "Add equipment", it: "Aggiungi equipaggiamento" },
  armor: { en: "Armor", it: "Armature" },
  empty: { en: "Empty inventory", it: "Inventario vuoto" },
  inventory: { en: "Inventory", it: "Inventario" },
  item: { en: "Items", it: "Oggetti" },
  missing: { en: "Unavailable resources", it: "Risorse non disponibili" },
  quantity: { en: "Qty", it: "Qtà" },
  tool: { en: "Tools", it: "Strumenti" },
  unnamed: { en: "<Unnamed>", it: "<Senza Nome>" },
  weapon: { en: "Weapons", it: "Armi" },
  partial: { en: "Partial weight", it: "Peso parziale" },
  stored: { en: "Not carried", it: "Non trasportato" },
  total: { en: "Carried weight", it: "Peso trasportato" },
  weight: { en: "Weight", it: "Peso" },
};
