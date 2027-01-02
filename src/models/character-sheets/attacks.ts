import { matchesWeaponFilter } from "../resources/equipment/weapons/weapon-filter";
import type { Weapon } from "../resources/equipment/weapons/weapon";
import type { ComputedStatistic, ContributionOrigin, StatisticContribution } from "./contribution";
import type { computeInventoryItems } from "./inventory";
import type { AttackProfile } from "./statistics/definitions";
import type { resolveStatistics } from "./statistics/resolve";

//------------------------------------------------------------------------------
// Attack Action
//------------------------------------------------------------------------------

export type AttackAction = {
  equipped: boolean;
  id: string;
  proficient: boolean;
} & (
  | {
      kind: "grapple" | "shove";
      profile: "unarmed";
      resolution: "saving_throw";
      save_dc: ComputedStatistic;
    }
  | ({
      attack_bonus: ComputedStatistic;
      damage: string;
      damage_bonus: ComputedStatistic;
      resolution: "attack_roll";
    } & (
      | { kind: "unarmed"; profile: "unarmed" }
      | {
          damage_versatile: string | null;
          item_id: string;
          kind: "weapon";
          profile: Exclude<AttackProfile, "unarmed">;
          weapon: Weapon;
        }
    ))
);

//------------------------------------------------------------------------------
// Compute Attack Actions
//------------------------------------------------------------------------------

export function computeAttackActions(
  inventory: ReturnType<typeof computeInventoryItems>,
  proficiencies: ReturnType<typeof resolveStatistics>["proficiencies"],
  withEquipment: ReturnType<typeof resolveStatistics>["withEquipment"],
) {
  const training: StatisticContribution = {
    formula: "@pb",
    operation: "add",
    origin: { kind: "base" },
  };
  const actions: AttackAction[] = [
    {
      attack_bonus: withEquipment("attacks.unarmed.attack_bonus", [training]),
      damage: "1",
      damage_bonus: withEquipment("attacks.unarmed.damage_bonus", []),
      equipped: true,
      id: "unarmed",
      kind: "unarmed",
      profile: "unarmed",
      proficient: true,
      resolution: "attack_roll",
    },
  ];
  for (const kind of ["grapple", "shove"] as const) {
    actions.push({
      equipped: true,
      id: kind,
      kind,
      profile: "unarmed",
      proficient: true,
      resolution: "saving_throw",
      save_dc: withEquipment("attacks.unarmed.save_dc", [training]),
    });
  }

  const carried = new Set(
    inventory.groups.filter((group) => group.carried).map((group) => group.id),
  );
  for (const item of inventory.items) {
    const weapon = item.resource;
    if (!item.quantity || weapon?.kind !== "weapon" || !carried.has(item.container_id)) continue;
    const proficient =
      proficiencies.weapon_types.some(({ value }) => value === weapon.type) ||
      proficiencies.weapons.some(({ value }) => value === weapon.id) ||
      proficiencies.weapon_filter.some(({ value }) => matchesWeaponFilter(weapon, value));
    const origin: ContributionOrigin = { id: item.id, kind: "equipment" };
    for (const profile of weaponProfiles(weapon)) {
      const modifiers: StatisticContribution[] = [];
      if (weapon.properties.includes("finesse")) {
        modifiers.push({
          formula: profile === "ranged_weapon" ? "@str_mod" : "@dex_mod",
          operation: "set_base_if_better",
          origin,
        });
      }
      const attack = proficient ? [...modifiers, { ...training, origin }] : modifiers;
      actions.push({
        attack_bonus: withEquipment(`attacks.${profile}.attack_bonus`, attack),
        damage: weapon.damage,
        damage_bonus: withEquipment(`attacks.${profile}.damage_bonus`, modifiers),
        damage_versatile: profile === "melee_weapon" ? (weapon.damage_versatile ?? null) : null,
        equipped: item.equipped,
        id: `${item.id}/${profile}`,
        item_id: item.id,
        kind: "weapon",
        profile,
        proficient,
        resolution: "attack_roll",
        weapon,
      });
    }
  }
  return actions;
}

//------------------------------------------------------------------------------
// Weapon Profiles
//------------------------------------------------------------------------------

function weaponProfiles(weapon: Weapon) {
  const profiles: Exclude<AttackProfile, "unarmed">[] = [];
  if (weapon.is_melee) profiles.push("melee_weapon");
  if (weapon.properties.includes("throw")) profiles.push("thrown_weapon");
  else if (weapon.is_ranged) profiles.push("ranged_weapon");
  return profiles;
}
