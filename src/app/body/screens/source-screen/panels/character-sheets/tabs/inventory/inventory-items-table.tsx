import { chakra } from "@chakra-ui/react";
import { useState } from "react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { useFormatGrams } from "~/measures/weight";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import type { Palette } from "~/utils/palette";
import SheetGroupedTable from "../../components/sheet-grouped-table";
import InventoryItemRow from "./inventory-item-row";

//------------------------------------------------------------------------------
// Inventory Items Table Props
//------------------------------------------------------------------------------

type InventoryItemsTableProps = {
  items: ComputedCharacterSheet["inventory"]["items"];
  palette: Palette;
};

//------------------------------------------------------------------------------
// Inventory Items Table
//------------------------------------------------------------------------------

export default function InventoryItemsTable({ items, palette }: InventoryItemsTableProps) {
  const { lang, t } = useI18nLangContext(labels);
  const formatWeight = useFormatGrams();
  const [expanded, setExpanded] = useState<string>();
  const totalWeight = items.reduce((sum, item) => sum + (item.weight_g ?? 0), 0);
  const partial = items.some((item) => item.weight_g === null);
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
  const groups = categories
    .map((kind) => ({ kind, rows: entries.filter((entry) => entry.kind === kind) }))
    .filter((group) => group.rows.length);
  return (
    <SheetGroupedTable
      title={t("inventory")}
      empty={t("empty")}
      footer={
        <chakra.div textAlign="end" px={3} fontSize="sm" fontWeight="semibold">
          {t(partial ? "partial" : "total")}: {formatWeight(totalWeight)}
        </chakra.div>
      }
    >
      {groups.length > 0 &&
        groups.map(({ kind, rows }, index) => (
          <chakra.tbody key={kind}>
            {index > 0 && (
              <chakra.tr aria-hidden="true">
                <chakra.td colSpan={3} h={0.5} />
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
                {t(kind)}
              </chakra.th>
              <chakra.th scope="col" px={3} py={2} textAlign="end" fontWeight="normal">
                {t("weight")}
              </chakra.th>
            </chakra.tr>
            {rows.map((item) => (
              <InventoryItemRow
                key={item.id}
                item={item}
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
  total: { en: "Total weight", it: "Peso totale" },
  weight: { en: "Weight", it: "Peso" },
};
