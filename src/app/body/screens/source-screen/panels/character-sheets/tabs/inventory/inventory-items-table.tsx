import { chakra } from "@chakra-ui/react";
import { Fragment, useState } from "react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { useI18nSystem } from "~/i18n/i18n-system";
import { useFormatGrams } from "~/measures/weight";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import { localizeResourceText } from "~/models/resources/localized-resource";
import type { Palette } from "~/utils/palette";
import SheetDescription from "../../components/sheet-description";
import SheetGroupedTable from "../../components/sheet-grouped-table";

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
  const [system] = useI18nSystem();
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
            {rows.map(({ id, label, notes, quantity, resource, weight_g }) => {
              const open = expanded === id;
              const toggle = () => setExpanded(open ? undefined : id);
              return (
                <Fragment key={id}>
                  <chakra.tr
                    bg="bg.panel"
                    borderWidth="thin"
                    cursor={resource || notes ? "pointer" : undefined}
                    onClick={resource || notes ? toggle : undefined}
                  >
                    <chakra.td w="1%" px={3} py={2} textAlign="center">
                      {quantity}
                    </chakra.td>
                    <chakra.td py={2} fontWeight="semibold" overflowWrap="anywhere">
                      {resource || notes ? (
                        <chakra.button
                          textAlign="start"
                          cursor="pointer"
                          type="button"
                          aria-expanded={open}
                        >
                          {label}
                        </chakra.button>
                      ) : (
                        label
                      )}
                    </chakra.td>
                    <chakra.td px={3} py={2} textAlign="end" whiteSpace="nowrap" w="1%">
                      {weight_g === null ? "—" : formatWeight(weight_g)}
                    </chakra.td>
                  </chakra.tr>
                  {open && (
                    <chakra.tr bg="bg.panel" borderWidth="thin">
                      <chakra.td colSpan={3}>
                        <SheetDescription
                          text={[
                            resource &&
                              `[[${resource.kind}:${resource.id}:${resource.name[lang] || label}]]`,
                            resource &&
                              localizeResourceText(resource.description, { lang, system }),
                            notes,
                          ]
                            .filter(Boolean)
                            .join("\n")}
                        />
                      </chakra.td>
                    </chakra.tr>
                  )}
                </Fragment>
              );
            })}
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
