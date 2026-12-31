import {
  Box,
  Grid,
  HStack,
  SimpleGrid,
  Switch,
  Text,
  useMediaQuery,
  VStack,
} from "@chakra-ui/react";
import { SettingsIcon } from "lucide-react";
import { useState } from "react";
import { z } from "zod";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { useFormatGrams } from "~/measures/weight";
import type { CharacterSheet } from "~/models/character-sheets/character-sheet";
import type { SheetCatalogue } from "~/models/character-sheets/choices/resources";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import {
  editInventoryItem,
  inventoryDestinations,
  mergeInventoryItems,
  moveInventoryItem,
  removeInventoryEntry,
  setEquipped,
} from "~/models/character-sheets/inventory";
import { useEquipmentAreaOptions } from "~/models/types/equipment-area";
import { createLocalStore } from "~/store/local-store";
import IconButton from "~/ui/icon-button";
import type { Palette } from "~/utils/palette";
import { createUuid } from "~/utils/uuid";
import SheetBox from "../../components/sheet-box";
import SheetNumberInput from "../../components/sheet-number-input";
import EquipmentAssignmentDialog from "./equipment-assignment-dialog";
import EquipmentSlotsBox from "./equipment-slots-box";
import InventoryContainerEditor from "./inventory-container-editor";
import InventoryDefinitionEditor from "./inventory-definition-editor";
import InventoryItemDialog from "./inventory-item-dialog";
import InventoryItemEditor from "./inventory-item-editor";
import InventoryItemsTable from "./inventory-items-table";
import type { StatisticControls } from "../../components/statistic-value";

//------------------------------------------------------------------------------
// Character Inventory Panel Props
//------------------------------------------------------------------------------

type CharacterInventoryPanelProps = {
  capacities: ComputedCharacterSheet["equipment_capacity"];
  editor: StatisticControls;
  catalogue: SheetCatalogue;
  character: CharacterSheet;
  palette: Palette;
  inventory: ComputedCharacterSheet["inventory"];
  onChange: (update: (sheet: CharacterSheet) => CharacterSheet) => void;
};

//------------------------------------------------------------------------------
// Character Inventory Panel
//------------------------------------------------------------------------------

export default function CharacterInventoryPanel({
  capacities,
  editor,
  catalogue,
  character,
  inventory,
  onChange,
  palette,
}: CharacterInventoryPanelProps) {
  const { lang, t } = useI18nLangContext(labels);
  const [hover] = useMediaQuery(["(hover: hover)"], { fallback: [false] });
  const [editingItemId, setEditingItemId] = useState<string>();
  const editingItem = inventory.items.find((item) => item.id === editingItemId);
  const [containerId, setContainerId] = useState<string>();
  const container = character.inventory.containers.find((c) => c.id === containerId);
  const [pending, setPending] = useState<string>();
  const names = new Map(
    inventory.items.map((item) => [
      item.id,
      item.name || item.resource?.name[lang] || (item.resource ? t("unnamed") : item.equipment_id),
    ]),
  );

  for (const group of inventory.groups) {
    if (group.id && group.name) {
      names.set(group.id, group.name);
    }
  }
  const duplicates = new Map<string, string[]>();
  for (const entry of inventory.items) {
    const label = names.get(entry.id)!;
    if (!entry.resource?.container || !entry.quantity) continue;
    const siblings = duplicates.get(label) ?? [];
    siblings.push(entry.id);
    duplicates.set(label, siblings);
  }
  for (const [label, ids] of duplicates) {
    if (ids.length > 1) ids.forEach((id, i) => names.set(id, `${label} (${i + 1})`));
  }

  const areas = useEquipmentAreaOptions().map((option) => {
    const assigned = inventory.items.filter(
      (item) => item.equipped && item.equipment_area === option.value,
    );
    const used = assigned.reduce((n, item) => n + item.equipment_cost, 0);
    const statistic = capacities[option.value];
    const capacity = statistic.value ?? 0;
    return {
      ...option,
      assigned,
      limit: capacity < 0 ? Infinity : Math.floor(capacity),
      statistic,
      used,
    };
  });
  function plan(id: string) {
    const item = inventory.items.find((entry) => entry.id === id);
    const area = areas.find((a) => a.value === item?.equipment_area);
    if (!area || !item || item.equipment_cost > area.limit) return;
    return { area, needed: area.used + item.equipment_cost - area.limit };
  }
  const replacement = pending && plan(pending);
  function equip(id: string, active: boolean, replace: string[] = []) {
    if (active) {
      const next = plan(id);
      if (!next) return;
      if (next.needed > 0) {
        if (next.area.limit === 1) replace = next.area.assigned.map((i) => i.id);
        else if (!replace.length) {
          setPending(id);
          return;
        }
      }
    }
    const splitId = createUuid();
    onChange((sheet) => ({
      ...sheet,
      inventory: {
        ...sheet.inventory,
        items: setEquipped(sheet.inventory.items, id, active, splitId, replace),
      },
    }));
    setPending(undefined);
  }
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState(false);
  const [byContainer, setByContainer] = useGroupedInventory();
  const formatWeight = useFormatGrams();
  const formatGold = new Intl.NumberFormat(lang, { maximumFractionDigits: 10 }).format;
  function removeItem(id: string) {
    onChange((sheet) => ({ ...sheet, inventory: removeInventoryEntry(sheet.inventory, id) }));
  }
  function moveItem(id: string, target: string | null, single = false) {
    const singleId = single ? createUuid() : undefined;
    const splitId = createUuid();
    onChange((sheet) => ({
      ...sheet,
      inventory: moveInventoryItem(sheet.inventory, catalogue, id, target, splitId, singleId),
    }));
  }
  function changeBalance(id: string, quantity: number) {
    onChange((sheet) => ({
      ...sheet,
      inventory: { ...sheet.inventory, currency: { ...sheet.inventory.currency, [id]: quantity } },
    }));
  }
  return (
    <VStack align="stretch">
      {pending && replacement && (
        <EquipmentAssignmentDialog
          items={replacement.area.assigned}
          names={names}
          needed={replacement.needed}
          onSave={(ids) => equip(pending, true, ids)}
          onClose={() => setPending(undefined)}
        />
      )}
      {editing && (
        <InventoryDefinitionEditor
          catalogue={catalogue}
          character={character}
          onChange={onChange}
          onClose={() => setEditing(false)}
        />
      )}
      <SheetBox
        title={t("coins")}
        actions={
          <IconButton
            Icon={SettingsIcon}
            opacity={hover ? 0 : 1}
            _groupHover={{ opacity: 1 }}
            _groupFocusWithin={{ opacity: 1 }}
            aria-label={t("manage")}
            label={t("manage")}
            position="absolute"
            insetEnd={1}
            size="2xs"
            variant="ghost"
            cursor="pointer"
            onClick={() => setEditing(true)}
          />
        }
      >
        <SimpleGrid minChildWidth="10rem" gap={3} p={3}>
          {inventory.currencies.map((coin) => {
            const name = coin.name[lang] || Object.values(coin.name).find(Boolean) || coin.id;
            const abbreviation =
              coin.abbreviation[lang] || Object.values(coin.abbreviation).find(Boolean);
            return (
              <VStack key={coin.id} gap={1}>
                <HStack gap={1.5}>
                  <Box
                    bg={coin.color}
                    boxSize={3}
                    rounded="full"
                    borderWidth="thin"
                    borderColor="blackAlpha.300"
                  />
                  <Text fontWeight="semibold" fontSize="sm">
                    {name}
                  </Text>
                </HStack>
                <HStack align="baseline" gap={1}>
                  <SheetNumberInput
                    label={name}
                    value={coin.quantity}
                    onValueChange={(quantity) => changeBalance(coin.id, quantity)}
                  />
                  <Text color="fg.muted" fontSize="sm">
                    {abbreviation}
                  </Text>
                </HStack>
                <Text fontSize="xs" color="fg.muted">
                  {formatGold(coin.quantity * coin.value_gp)} {t("gold")}
                  {inventory.track_coin_weight &&
                    ` · ${formatWeight(coin.quantity * coin.weight_g)}`}
                </Text>
              </VStack>
            );
          })}
          {!inventory.currencies.length && (
            <Text textAlign="center" color="fg.muted">
              {t("empty")}
            </Text>
          )}
        </SimpleGrid>
        <HStack justify="space-between" wrap="wrap" px={3} py={2}>
          <Switch.Root
            cursor="pointer"
            size="sm"
            checked={inventory.track_coin_weight}
            onCheckedChange={({ checked }) =>
              onChange((sheet) => ({
                ...sheet,
                inventory: { ...sheet.inventory, track_coin_weight: checked },
              }))
            }
          >
            <Switch.HiddenInput />
            <Switch.Control _checked={{ bg: { base: palette[800], _dark: palette[100] } }} />
            <Switch.Label color="fg.muted" fontWeight="normal">
              {t("trackWeight")}
            </Switch.Label>
          </Switch.Root>
          <Text textAlign="end" ms="auto" fontWeight="semibold" fontSize="sm">
            {t("total")}: {formatGold(inventory.value_gp)} {t("gold")}
            {inventory.track_coin_weight && ` · ${formatWeight(inventory.weight_g)}`}
          </Text>
        </HStack>
      </SheetBox>
      <Switch.Root
        alignSelf="end"
        cursor="pointer"
        size="sm"
        checked={byContainer}
        onCheckedChange={({ checked }) => setByContainer(checked)}
      >
        <Switch.HiddenInput />
        <Switch.Label color="fg.muted" fontWeight="normal">
          {t("grouped")}
        </Switch.Label>
        <Switch.Control _checked={{ bg: { base: palette[800], _dark: palette[100] } }} />
      </Switch.Root>
      <Grid
        alignItems="start"
        gap={2}
        templateColumns={{ base: "minmax(0,1fr)", lg: "minmax(0,1fr) minmax(0,2fr)" }}
      >
        <EquipmentSlotsBox
          areas={areas}
          names={names}
          editor={editor}
          onUnequip={(id) => equip(id, false)}
        />
        <Box minW={0}>
          {adding && (
            <InventoryItemDialog
              onClose={() => setAdding(false)}
              onSave={(equipment_id, quantity) => {
                const item = {
                  container_id: null,
                  equipment_id,
                  equipped: false,
                  id: createUuid(),
                  name: null,
                  notes: "",
                  quantity,
                };
                onChange((sheet) => ({
                  ...sheet,
                  inventory: {
                    ...sheet.inventory,
                    items: mergeInventoryItems([...sheet.inventory.items, item]),
                  },
                }));
                setAdding(false);
              }}
            />
          )}
          {editingItem && (
            <InventoryItemEditor
              item={editingItem}
              onClose={() => setEditingItemId(undefined)}
              onSave={(name, notes, quantity) => {
                const splitId = createUuid();
                onChange((sheet) => ({
                  ...sheet,
                  inventory: {
                    ...sheet.inventory,
                    items: editInventoryItem(
                      sheet.inventory.items,
                      editingItem.id,
                      { name, notes },
                      quantity,
                      splitId,
                    ),
                  },
                }));
              }}
            />
          )}
          {containerId && (
            <InventoryContainerEditor
              container={container}
              onClose={() => setContainerId(undefined)}
              onSave={(name, carried) => {
                const next = { carried, id: container?.id ?? createUuid(), name };
                onChange((sheet) => ({
                  ...sheet,
                  inventory: {
                    ...sheet.inventory,
                    containers: container
                      ? sheet.inventory.containers.map((c) => (c.id === container.id ? next : c))
                      : [...sheet.inventory.containers, next],
                  },
                }));
              }}
            />
          )}
          <InventoryItemsTable
            canEquip={(id) => !!plan(id)}
            names={names}
            onEquip={(itemId) => equip(itemId, true)}
            onUnequip={(itemId) => equip(itemId, false)}
            destinations={(id) => inventoryDestinations(character.inventory, catalogue, id)}
            onContainer={setContainerId}
            onMove={moveItem}
            onEdit={setEditingItemId}
            onAdd={() => setAdding(true)}
            onQuantityChange={(id, quantity) =>
              onChange((sheet) => ({
                ...sheet,
                inventory: {
                  ...sheet.inventory,
                  items: sheet.inventory.items.map((item) =>
                    item.id === id ? { ...item, quantity } : item,
                  ),
                },
              }))
            }
            onRemove={removeItem}
            byContainer={byContainer}
            inventory={inventory}
            palette={palette}
          />
        </Box>
      </Grid>{" "}
    </VStack>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  unnamed: { en: "<Unnamed>", it: "<Senza Nome>" },
  coins: { en: "Coins", it: "Monete" },
  empty: { en: "No currencies", it: "Nessuna moneta" },
  grouped: { en: "Group by container", it: "Raggruppa per contenitore" },
  gold: { en: "GP", it: "MO" },
  manage: { en: "Manage currencies", it: "Gestisci monete" },
  total: { en: "Total", it: "Totale" },
  trackWeight: { en: "Track coin weight", it: "Traccia peso monete" },
};

//------------------------------------------------------------------------------
// Inventory Grouping
//------------------------------------------------------------------------------

const { use: useGroupedInventory } = createLocalStore(
  "character-sheets.grouped-inventory",
  false,
  z.boolean().parse,
);
