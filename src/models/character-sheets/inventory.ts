import { z } from "zod";
import type { CharacterSheet } from "./character-sheet";
import type { SheetCatalogue } from "./choices/resources";

//------------------------------------------------------------------------------
// Inventory Item
//------------------------------------------------------------------------------

export const inventoryItemSchema = z.object({
  container_id: z.uuid().nullable().default(null),
  equipment_id: z.uuid(),
  id: z.uuid(),
  name: z.string().trim().nullable().default(null),
  notes: z.string().default(""),
  quantity: z.number().int().nonnegative().default(1),
});
type InventoryItem = z.infer<typeof inventoryItemSchema>;

//------------------------------------------------------------------------------
// Merge Inventory Items
//------------------------------------------------------------------------------

export function mergeInventoryItems(
  items: InventoryItem[],
  previous: InventoryItem[] = [],
): InventoryItem[] {
  const occupied = new Set(items.map((item) => item.container_id));
  const previouslyOccupied = new Set(previous.map((item) => item.container_id));
  // Prefer unchanged destination stacks over incoming items and newly emptied containers.
  const destinations = new Set(previous.filter((item) => !previouslyOccupied.has(item.id)));
  const stacks = new Map<string, number>();
  const result: InventoryItem[] = [];
  for (const item of items) {
    if (occupied.has(item.id)) {
      result.push(item);
      continue;
    }
    const key = JSON.stringify([item.container_id, item.equipment_id, item.name, item.notes]);
    const index = stacks.get(key);
    if (index === undefined) {
      stacks.set(key, result.length);
      result.push(item);
      continue;
    }
    const stack = result[index]!;
    const destination = destinations.has(item) ? item : stack;
    result[index] = { ...destination, quantity: stack.quantity + item.quantity };
  }
  return result;
}

//------------------------------------------------------------------------------
// Edit Inventory Item
//------------------------------------------------------------------------------

export function editInventoryItem(
  items: InventoryItem[],
  id: string,
  changes: Pick<InventoryItem, "name" | "notes">,
  quantity: number,
  splitId: string,
): InventoryItem[] {
  const item = items.find((entry) => entry.id === id);
  if (
    !item ||
    quantity > item.quantity ||
    quantity < Math.min(1, item.quantity) ||
    !Number.isSafeInteger(quantity)
  )
    return items;
  const split = quantity < item.quantity;
  if (split && items.some((entry) => entry.container_id === id)) return items;
  const updated = items.map((entry) =>
    entry !== item
      ? entry
      : split
        ? { ...item, quantity: item.quantity - quantity }
        : { ...item, ...changes },
  );
  if (split) updated.push({ ...item, ...changes, id: splitId, quantity });
  return mergeInventoryItems(updated, items);
}

//------------------------------------------------------------------------------
// Compute Inventory Items
//------------------------------------------------------------------------------

export function computeInventoryItems(
  inventory: CharacterSheet["inventory"],
  catalogue?: SheetCatalogue,
) {
  const items = inventory.items.map((item) => {
    const id = item.equipment_id;
    const resource =
      catalogue?.armor?.get(id) ??
      catalogue?.weapon?.get(id) ??
      catalogue?.item?.get(id) ??
      catalogue?.tool?.get(id);
    return {
      ...item,
      resource,
      weight_g: resource?.weight == null ? null : resource.weight * item.quantity,
    };
  });

  const containers = new Map(
    items.flatMap((item) =>
      item.quantity === 1 && item.resource?.container
        ? [[item.id, item.resource.container] as const]
        : [],
    ),
  );
  const virtual = new Set(inventory.containers.map((c) => c.id));
  for (const item of items) {
    // Keep contents accessible when the container resource isn't installed.
    if (item.container_id && !containers.has(item.container_id) && !virtual.has(item.container_id))
      item.container_id = null;
  }

  const groups: InventoryGroup[] = [];
  function visit(id: string | null, name: string | null, carried: boolean, path: string[]) {
    const group: InventoryGroup = {
      capacity: id ? containers.get(id)?.capacity : null,
      carried,
      id,
      name,
      partial: false,
      path,
      weight_g: 0,
    };
    groups.push(group);
    for (const item of items) {
      if (item.container_id !== id) continue;
      group.weight_g += item.weight_g ?? 0;
      if (item.weight_g === null) group.partial = true;
      const container = containers.get(item.id);
      if (!container) continue;
      const contents = visit(item.id, null, carried, [...path, item.id]);
      group.weight_g += contents.weight_g * container.weight_multiplier;
      if (contents.partial && container.weight_multiplier !== 0) group.partial = true;
    }
    return group;
  }

  const root = visit(null, null, true, []);
  let carried_weight_g = root.weight_g;
  let partial_weight = root.partial;
  for (const container of inventory.containers) {
    const group = visit(container.id, container.name, container.carried, [container.id]);
    if (container.carried) {
      carried_weight_g += group.weight_g;
      partial_weight ||= group.partial;
    }
  }
  return { carried_weight_g, groups, items, partial_weight };
}

//------------------------------------------------------------------------------
// Inventory Group
//------------------------------------------------------------------------------

type InventoryGroup = {
  capacity: number | "unspecified" | "unlimited" | null | undefined;
  carried: boolean;
  id: string | null;
  name: string | null;
  partial: boolean;
  path: string[];
  weight_g: number;
};
