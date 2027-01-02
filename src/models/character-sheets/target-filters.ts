import { z } from "zod";
import { weaponPropertySchema } from "../types/weapon-property";
import { weaponTypeSchema } from "../types/weapon-type";
import type { Weapon } from "../resources/equipment/weapons/weapon";
import type { ContributionOrigin } from "./contribution";

//------------------------------------------------------------------------------
// Target Filter
//------------------------------------------------------------------------------

const comparison = z.enum(["is", "is_not"]);

export const targetFilterSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("self") }),
  z.object({
    kind: z.literal("weapon_kind"),
    operator: comparison,
    value: z.enum(["melee", "ranged"]),
  }),
  z.object({
    kind: z.literal("weapon_category"),
    operator: comparison,
    values: z.array(weaponTypeSchema).min(1),
  }),
  z.object({
    kind: z.literal("damage_type"),
    operator: comparison,
    values: z.array(z.uuid()).min(1),
  }),
  z.object({ kind: z.literal("weapon"), operator: comparison, values: z.array(z.uuid()).min(1) }),
  z.object({
    kind: z.literal("weapon_property"),
    operator: z.enum(["any", "all", "none"]),
    values: z.array(weaponPropertySchema).min(1),
  }),
  z.object({
    kind: z.literal("grip"),
    operator: comparison,
    value: z.enum(["one_handed", "two_handed"]),
  }),
]);
export type TargetFilter = z.infer<typeof targetFilterSchema>;

//------------------------------------------------------------------------------
// Filter Groups
//------------------------------------------------------------------------------

export const targetFiltersSchema = z.array(z.object({ all: z.array(targetFilterSchema).min(1) }));
export type TargetFilters = z.infer<typeof targetFiltersSchema>;

//------------------------------------------------------------------------------
// Available Filters
//------------------------------------------------------------------------------

export function filterKinds(target: string, self: boolean): TargetFilter["kind"][] {
  if (target === "attacks.unarmed.damage") return ["damage_type"];
  const aggregate = /^attacks\.(all|all_physical)\./.test(target);
  if (!aggregate && !/^attacks\.(melee|ranged|thrown)_weapon\./.test(target)) return [];
  const kinds: TargetFilter["kind"][] = [
    "weapon_category",
    "weapon_kind",
    "weapon",
    "weapon_property",
  ];
  if (aggregate || target.startsWith("attacks.melee_weapon.")) kinds.push("grip");
  if (target.endsWith(".damage")) kinds.push("damage_type");
  if (self) kinds.push("self");
  return kinds;
}

//------------------------------------------------------------------------------
// Filter Context
//------------------------------------------------------------------------------

export type WeaponContext = {
  grip: "one_handed" | "two_handed";
  itemId: string;
  weapon: Weapon;
};

//------------------------------------------------------------------------------
// Match Target Filters
//------------------------------------------------------------------------------

export function matchesTargetFilters(
  filters: TargetFilters,
  origin: ContributionOrigin,
  context?: WeaponContext,
  damageType = context?.weapon.damage_type,
) {
  function matches(filter: TargetFilter) {
    if (filter.kind === "damage_type")
      return !!damageType && filter.values.includes(damageType) === (filter.operator === "is");
    if (!context) return false;
    const { grip, itemId, weapon } = context;
    switch (filter.kind) {
      case "self":
        return origin.kind === "equipment" && origin.id === itemId;
      case "weapon_category":
        return filter.values.includes(weapon.type) === (filter.operator === "is");
      case "weapon_kind": {
        const matchesKind = filter.value === "melee" ? weapon.is_melee : weapon.is_ranged;
        return matchesKind === (filter.operator === "is");
      }
      case "weapon":
        return filter.values.includes(weapon.id) === (filter.operator === "is");
      case "grip":
        return (filter.value === grip) === (filter.operator === "is");
      case "weapon_property": {
        const has = (value: (typeof filter.values)[number]) => weapon.properties.includes(value);
        if (filter.operator === "all") return filter.values.every(has);
        return filter.values.some(has) === (filter.operator === "any");
      }
    }
  }
  return !filters.length || filters.some((group) => group.all.every(matches));
}
