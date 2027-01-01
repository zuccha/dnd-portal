import { z } from "zod";
import { getEquipmentUsage } from "../resources/equipment/equipment-usage";
import { resolveBenefitDescription } from "./benefits/description";
import { matchesOption } from "./benefits/list";
import { computeCounter } from "./benefits/usage";
import { answersSchema } from "./choices/schema";
import type { CharacterSheet } from "./character-sheet";
import type { ChoiceScope } from "./choices/resolve";
import type { SheetCatalogue } from "./choices/resources";
import type { FormulaValue } from "./formula";

//------------------------------------------------------------------------------
// Inventory Item
//------------------------------------------------------------------------------

export const inventoryItemSchema = z
  .object({
    choices: answersSchema.removeDefault().optional(),
    attuned: z.boolean().default(false),
    container_id: z.uuid().nullable().default(null),
    equipment_id: z.uuid(),
    equipped: z.boolean().default(false),
    id: z.uuid(),
    initial_uses: z.record(z.uuid(), z.number().int().nonnegative()).optional(),
    name: z.string().trim().nullable().default(null),
    notes: z.string().default(""),
    quantity: z.number().int().nonnegative().default(1),
  })
  .refine((item) => !item.initial_uses || item.quantity <= 1)
  .refine((item) => !item.attuned || item.quantity === 1)
  .refine((item) => !item.equipped || (item.quantity === 1 && item.container_id === null));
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
    if (
      occupied.has(item.id) ||
      item.initial_uses ||
      item.attuned ||
      item.equipped ||
      (item.choices && Object.keys(item.choices).length)
    ) {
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
  changes: Pick<InventoryItem, "choices" | "initial_uses" | "name" | "notes">,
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
// Equip or Attune One Inventory Item
//------------------------------------------------------------------------------

export function setInventoryItemState(
  state: "equipped" | "attuned",
  items: InventoryItem[],
  id: string,
  active: boolean,
  splitId: string,
  replace: readonly string[] = [],
): InventoryItem[] {
  const item = items.find((entry) => entry.id === id);
  if (!item || !item.quantity || active === item[state]) return items;
  const split = item.quantity > 1;
  const instance = {
    ...item,
    [state]: active,
    container_id: state === "equipped" ? null : item.container_id,
    id: split ? splitId : id,
    quantity: 1,
  };
  const updated = items.map((entry) =>
    active && replace.includes(entry.id)
      ? { ...entry, [state]: false }
      : entry !== item
        ? entry
        : split
          ? { ...item, quantity: item.quantity - 1 }
          : instance,
  );
  if (split) updated.push(instance);
  return mergeInventoryItems(updated, items);
}

//------------------------------------------------------------------------------
// Equipment Lookup
//------------------------------------------------------------------------------

export function equipment(id: string, catalogue?: SheetCatalogue) {
  return (
    catalogue?.armor?.get(id) ??
    catalogue?.weapon?.get(id) ??
    catalogue?.item?.get(id) ??
    catalogue?.tool?.get(id)
  );
}

//------------------------------------------------------------------------------
// Inventory Destinations
//------------------------------------------------------------------------------

export function inventoryDestinations(
  inventory: CharacterSheet["inventory"],
  catalogue: SheetCatalogue,
  id: string,
) {
  const items = new Map(inventory.items.map((item) => [item.id, item]));
  const source = items.get(id);
  const targets = new Map<string | null, string[]>();
  if (!source) return targets;
  if (source.container_id !== null) targets.set(null, []);
  for (const container of inventory.containers) {
    if (container.id !== source.container_id) targets.set(container.id, [container.id]);
  }
  for (const item of inventory.items) {
    if (
      item.id === source.container_id ||
      item.quantity === 0 ||
      !equipment(item.equipment_id, catalogue)?.container
    )
      continue;
    // Walk persisted parents, even when an intermediate resource is unavailable.
    const path = [item.id];
    let parent = item.container_id;
    while (parent) {
      path.unshift(parent);
      parent = items.get(parent)?.container_id ?? null;
    }
    if (!path.includes(id)) targets.set(item.id, path);
  }
  return targets;
}

//------------------------------------------------------------------------------
// Move Inventory Item
//------------------------------------------------------------------------------

export function moveInventoryItem(
  inventory: CharacterSheet["inventory"],
  catalogue: SheetCatalogue,
  id: string,
  target: string | null,
  splitId: string,
  singleId?: string,
) {
  if (!inventoryDestinations(inventory, catalogue, id).has(target)) return inventory;
  const destination = inventory.items.find((item) => item.id === target);
  const split = destination && destination.quantity > 1;
  const container_id = split ? splitId : target;
  const source = singleId ? inventory.items.find((item) => item.id === id) : undefined;
  if (source?.quantity === 0) return inventory;
  const splitSource = source && source.quantity > 1;
  const items = inventory.items.map((item) => {
    if (item.id === id)
      return splitSource
        ? { ...item, quantity: item.quantity - 1 }
        : { ...item, container_id, equipped: false };
    if (split && item === destination) return { ...item, quantity: item.quantity - 1 };
    return item;
  });
  if (splitSource && singleId) items.push({ ...source, container_id, id: singleId, quantity: 1 });
  if (split) items.push({ ...destination, id: splitId, quantity: 1 });
  return { ...inventory, items: mergeInventoryItems(items, inventory.items) };
}

//------------------------------------------------------------------------------
// Remove Inventory Entry
//------------------------------------------------------------------------------

export function removeInventoryEntry(inventory: CharacterSheet["inventory"], id: string) {
  const parent = inventory.items.find((item) => item.id === id)?.container_id ?? null;
  const items = inventory.items
    .filter((item) => item.id !== id)
    .map((item) => (item.container_id === id ? { ...item, container_id: parent } : item));
  return {
    ...inventory,
    containers: inventory.containers.filter((container) => container.id !== id),
    items: mergeInventoryItems(items, inventory.items),
  };
}

//------------------------------------------------------------------------------
// Compute Inventory Items
//------------------------------------------------------------------------------

export function computeInventoryItems(
  inventory: CharacterSheet["inventory"],
  catalogue: SheetCatalogue | undefined,
  scopes: ReadonlyMap<string, ChoiceScope>,
  values: Record<string, FormulaValue>,
  spent: CharacterSheet["spent_uses"],
) {
  const occupied = new Set(inventory.items.map((item) => item.container_id));
  const items = inventory.items.map((item) => {
    const resource = equipment(item.equipment_id, catalogue);
    const scope = scopes.get(item.id);
    const benefits =
      scope &&
      resource?.benefits.filter((benefit) => {
        const group = benefit.group;
        if (!group) return true;
        const answer = scope.answers.find((a) => a.choice.id === group.choice_id);
        return answer?.status !== "complete" || matchesOption(benefit, scope.answers);
      });
    const counters = new Map<string, ReturnType<typeof computeCounter>>();
    for (const [id, counter] of scope?.counters ?? []) {
      const count = benefits?.filter((b) => b.counter_ids?.includes(id)).length;
      if (count)
        counters.set(id, computeCounter(counter, values, spent[counter.id] ?? 0, count > 1));
    }
    return {
      ...item,
      ...(resource ? getEquipmentUsage(resource) : { equipment_area: null, equipment_cost: 1 }),
      answers: scope?.answers ?? [],
      attunement_cost: Math.max(0, resource?.required_attunement_slots ?? 0),
      benefits:
        scope &&
        benefits?.map((benefit) => ({
          ...benefit,
          description: resolveBenefitDescription(benefit, values, scope),
          unlock_level:
            benefit.minimum_level && benefit.minimum_level > Number(values["@level"])
              ? benefit.minimum_level
              : null,
        })),
      counters,
      occupied: occupied.has(item.id),
      resource,
      weight_g: (resource?.weight ?? 0) * item.quantity,
    };
  });

  const containers = new Map(
    items.flatMap((item) =>
      item.occupied && item.quantity === 1 && item.resource?.container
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
      path,
      weight_g: 0,
    };
    groups.push(group);
    for (const item of items) {
      if (item.container_id !== id) continue;
      group.weight_g += item.weight_g;
      const container = containers.get(item.id);
      if (!container) continue;
      const contents = visit(item.id, null, carried, [...path, item.id]);
      group.weight_g += contents.weight_g * container.weight_multiplier;
    }
    return group;
  }

  const root = visit(null, null, true, []);
  let carried_weight_g = root.weight_g;
  for (const container of inventory.containers) {
    const group = visit(container.id, container.name, container.carried, [container.id]);
    if (container.carried) {
      carried_weight_g += group.weight_g;
    }
  }
  return { carried_weight_g, groups, items };
}

//------------------------------------------------------------------------------
// Inventory Group
//------------------------------------------------------------------------------

type InventoryGroup = {
  capacity: number | "unspecified" | "unlimited" | null | undefined;
  carried: boolean;
  id: string | null;
  name: string | null;
  path: string[];
  weight_g: number;
};
