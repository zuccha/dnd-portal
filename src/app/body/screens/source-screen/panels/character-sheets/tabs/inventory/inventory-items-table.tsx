import { chakra, Dialog, HStack, Icon, Portal, Span, VStack, Text } from "@chakra-ui/react";
import { FolderIcon, FolderPlusIcon, PlusIcon } from "lucide-react";
import { useState } from "react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { useFormatGrams } from "~/measures/weight";
import type { CharacterSheet } from "~/models/character-sheets/character-sheet";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import Button from "~/ui/button";
import IconButton from "~/ui/icon-button";
import SortableListHandle from "~/ui/sortable-list-handle";
import Tooltip from "~/ui/tooltip";
import type { Palette } from "~/utils/palette";
import SheetGroupedTable from "../../components/sheet-grouped-table";
import InventoryItemMenu from "./inventory-item-menu";
import InventoryItemRow from "./inventory-item-row";
import { useInventoryDrag } from "./use-inventory-drag";

//------------------------------------------------------------------------------
// Inventory Items Table Props
//------------------------------------------------------------------------------

type InventoryItemsTableProps = {
  onChange: (update: (sheet: CharacterSheet) => CharacterSheet) => void;
  byContainer: boolean;
  destinations: (id: string) => Map<string | null, string[]>;
  inventory: ComputedCharacterSheet["inventory"];
  onAdd: () => void;
  onContainer: (id: string) => void;
  onMove: (id: string, target: string | null, single?: boolean) => void;
  names: Map<string, string>;
  attunementLimit: number;
  onAttune: (id: string, active: boolean) => void;
  canEquip: (id: string) => boolean;
  onEquip: (id: string) => void;
  onUnequip: (id: string) => void;
  onEdit: (id: string) => void;
  onQuantityChange: (id: string, quantity: number) => void;
  onRemove: (id: string) => void;
  palette: Palette;
};

//------------------------------------------------------------------------------
// Inventory Items Table
//------------------------------------------------------------------------------

export default function InventoryItemsTable({
  onChange,
  byContainer,
  destinations,
  onContainer,
  onMove,
  inventory,
  onAdd,
  names,
  attunementLimit,
  onAttune,
  canEquip,
  onEquip,
  onUnequip,
  onEdit,
  onQuantityChange,
  onRemove,
  palette,
}: InventoryItemsTableProps) {
  const { lang, t } = useI18nLangContext(labels);
  const formatWeight = useFormatGrams();
  const [moving, setMoving] = useState<string>();
  const drag = useInventoryDrag(destinations, onMove, setMoving);
  const [expanded, setExpanded] = useState<string>();
  const { items, carried_weight_g: totalWeight } = inventory;
  const entries = items
    .map((item) => ({
      ...item,
      kind: item.resource?.kind ?? "missing",
      label: names.get(item.id)!,
    }))
    .sort((a, b) => a.label.localeCompare(b.label, lang));
  const virtualIds = new Set(inventory.groups.flatMap((g) => (g.name && g.id ? [g.id] : [])));
  const targets = moving
    ? Array.from(destinations(moving), ([id, path]) => ({
        id,
        label: path.length ? path.map((key) => names.get(key)).join(" ▸ ") : t("inventory"),
      }))
    : [];
  const groups = byContainer
    ? sortContainerGroups(inventory.groups, names, virtualIds, lang).map((group) => {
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
          hasFolder: group.path.some((id) => virtualIds.has(id)),
          virtual: group.name,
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
          weight: `${weight}${capacity ? ` / ${capacity}` : ""}`,
        };
      })
    : categories
        .map((kind) => ({
          hasFolder: false,
          virtual: null,
          key: kind,
          over: false,
          rows: entries.filter((entry) => entry.kind === kind),
          title: t(kind),
          weight: t("weight"),
        }))
        .filter((group) => group.rows.length);
  return (
    <>
      <SheetGroupedTable
        actions={
          <HStack gap={0}>
            {byContainer && (
              <IconButton
                Icon={FolderPlusIcon}
                size="2xs"
                variant="ghost"
                cursor="pointer"
                label={t("container")}
                aria-label={t("container")}
                onClick={() => onContainer("new")}
              />
            )}
            <IconButton
              Icon={PlusIcon}
              size="2xs"
              variant="ghost"
              cursor="pointer"
              label={t("add")}
              aria-label={t("add")}
              onClick={onAdd}
            />
          </HStack>
        }
        title={t("inventory")}
        empty={t("empty")}
        footer={
          <chakra.div textAlign="end" px={3} fontSize="sm" fontWeight="semibold">
            {t("total")}: {formatWeight(totalWeight)}
          </chakra.div>
        }
      >
        {groups.length > 0 &&
          groups.map(({ hasFolder, key, over, rows, title, virtual, weight }, index) => (
            <chakra.tbody key={key}>
              {index > 0 && (
                <chakra.tr aria-hidden="true">
                  <chakra.td colSpan={byContainer ? 7 : 6} h={0.5} />
                </chakra.tr>
              )}
              <chakra.tr
                bg="bg.panel"
                {...drag.drop(key === "root" ? null : key, `header-${key}`)}
                borderWidth="thin"
                color="fg.muted"
                fontSize="xs"
                textTransform="uppercase"
              >
                {byContainer && (
                  <chakra.th textAlign="center" color={{ base: palette[800], _dark: palette[100] }}>
                    {hasFolder && (
                      <Tooltip content={t("virtual")} showArrow>
                        <Span
                          display="inline-flex"
                          verticalAlign="middle"
                          role="img"
                          aria-label={t("virtual")}
                        >
                          <Icon as={FolderIcon} boxSize={3.5} />
                        </Span>
                      </Tooltip>
                    )}
                  </chakra.th>
                )}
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
                <chakra.th scope="col" aria-label={t("attunement")} />
                <chakra.th scope="col" aria-label={t("equipment")} />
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
                <chakra.th pe={2} textAlign="end">
                  {virtual && (
                    <InventoryItemMenu
                      label={virtual}
                      onEdit={() => onContainer(key)}
                      onRemove={() => onRemove(key)}
                    />
                  )}
                </chakra.th>
              </chakra.tr>
              {!rows.length && (
                <chakra.tr bg="bg.panel" borderWidth="thin">
                  {byContainer && <chakra.td />}
                  <chakra.td
                    colSpan={6}
                    px={3}
                    textAlign="start"
                    color="fg.muted"
                    fontStyle="italic"
                    py={2}
                  >
                    {t("noItems")}
                  </chakra.td>
                </chakra.tr>
              )}
              {rows.map((item) => (
                <InventoryItemRow
                  onChange={onChange}
                  palette={palette}
                  key={item.id}
                  item={item}
                  canAttune={item.attunement_cost <= attunementLimit}
                  onAttune={(active) => onAttune(item.id, active)}
                  canEquip={canEquip(item.id)}
                  onEquip={() => onEquip(item.id)}
                  onUnequip={() => onUnequip(item.id)}
                  handle={
                    byContainer ? (
                      <SortableListHandle
                        {...drag.handle(item.id, names.get(item.id)!)}
                        w={7}
                        h={7}
                      />
                    ) : undefined
                  }
                  drop={drag.drop(item.id, item.id)}
                  onMove={() => setMoving(item.id)}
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
      {moving && (
        <Dialog.Root
          open
          placement="center"
          scrollBehavior="inside"
          onOpenChange={({ open }) => {
            if (!open) setMoving(undefined);
          }}
        >
          <Portal>
            <Dialog.Backdrop />
            <Dialog.Positioner>
              <Dialog.Content>
                <Dialog.Header>
                  <Dialog.Title>
                    {t("move")}: {names.get(moving)}
                  </Dialog.Title>
                </Dialog.Header>
                <Dialog.Body>
                  <VStack align="stretch" gap={1}>
                    {!targets.length && <Text color="fg.muted">{t("noTargets")}</Text>}
                    {targets.map(({ id, label }) => (
                      <Button
                        key={id ?? "root"}
                        variant="ghost"
                        justifyContent="start"
                        whiteSpace="normal"
                        h="auto"
                        py={2}
                        onClick={() => {
                          onMove(moving, id);
                          setMoving(undefined);
                        }}
                      >
                        {label}
                      </Button>
                    ))}
                  </VStack>
                </Dialog.Body>
                <Dialog.Footer>
                  <Button variant="ghost" onClick={() => setMoving(undefined)}>
                    {t("cancel")}
                  </Button>
                </Dialog.Footer>
              </Dialog.Content>
            </Dialog.Positioner>
          </Portal>
        </Dialog.Root>
      )}
    </>
  );
}

//------------------------------------------------------------------------------
// Sort Container Groups
//------------------------------------------------------------------------------

function sortContainerGroups(
  groups: ComputedCharacterSheet["inventory"]["groups"],
  names: Map<string, string>,
  virtual: Set<string>,
  lang: string,
) {
  const collator = new Intl.Collator(lang, { numeric: true });
  return [...groups].sort((a, b) => {
    // Compare the first differing ancestors so each subtree stays together.
    for (let i = 0; i < Math.min(a.path.length, b.path.length); i++) {
      const left = a.path[i]!;
      const right = b.path[i]!;
      if (left === right) continue;
      return (
        Number(virtual.has(left)) - Number(virtual.has(right)) ||
        collator.compare(names.get(left) ?? "", names.get(right) ?? "") ||
        left.localeCompare(right)
      );
    }
    return a.path.length - b.path.length;
  });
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
  cancel: { en: "Cancel", it: "Annulla" },
  container: { en: "Add virtual container", it: "Aggiungi contenitore virtuale" },
  empty: { en: "Empty inventory", it: "Inventario vuoto" },
  inventory: { en: "Inventory", it: "Inventario" },
  item: { en: "Items", it: "Oggetti" },
  missing: { en: "Unavailable resources", it: "Risorse non disponibili" },
  move: { en: "Move", it: "Sposta" },
  noItems: { en: "No items", it: "Nessun elemento" },
  noTargets: { en: "No available destinations", it: "Nessuna destinazione disponibile" },
  attunement: { en: "Attunement", it: "Sintonia" },
  equipment: { en: "Equipment", it: "Equipaggiamento" },
  quantity: { en: "Qty", it: "Qtà" },
  stored: { en: "Not carried", it: "Non trasportato" },
  tool: { en: "Tools", it: "Strumenti" },
  total: { en: "Carried items", it: "Peso degli oggetti trasportati" },
  virtual: { en: "Virtual container", it: "Contenitore virtuale" },
  weapon: { en: "Weapons", it: "Armi" },
  weight: { en: "Weight", it: "Peso" },
};
