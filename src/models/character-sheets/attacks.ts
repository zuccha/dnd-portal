import { matchesWeaponFilter } from "../resources/equipment/weapons/weapon-filter";
import { diceFormulaSchema } from "./contribution";
import type { Weapon } from "../resources/equipment/weapons/weapon";
import type { ComputedStatistic, ContributionOrigin, StatisticContribution } from "./contribution";
import type { computeInventoryItems } from "./inventory";
import type { AttackProfile } from "./statistics/definitions";
import type { resolveStatistics } from "./statistics/resolve";
import type { WeaponContext } from "./target-filters";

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
      save_dc: AttackStatistic;
    }
  | ({
      attack_bonus: AttackStatistic;
      damage: AttackStatistic;
      resolution: "attack_roll";
    } & (
      | { kind: "unarmed"; profile: "unarmed" }
      | {
          attack_bonus_versatile: AttackStatistic | null;
          damage_versatile: AttackStatistic | null;
          equipped_ids: string[];
          item_id: string;
          kind: "weapon";
          profile: Exclude<AttackProfile, "unarmed">;
          weapon: Weapon;
        }
    ))
);

//------------------------------------------------------------------------------
// Attack Statistic
//------------------------------------------------------------------------------

type AttackStatistic = ComputedStatistic & {
  virtual: StatisticContribution[];
  weaponContext?: WeaponContext;
};

//------------------------------------------------------------------------------
// Compute Attack Actions
//------------------------------------------------------------------------------

export function computeAttackActions(
  inventory: ReturnType<typeof computeInventoryItems>,
  proficiencies: ReturnType<typeof resolveStatistics>["proficiencies"],
  resolve: ReturnType<typeof resolveStatistics>["withEquipment"],
) {
  function withEquipment(
    target: Parameters<typeof resolve>[0],
    virtual: StatisticContribution[],
    weaponContext?: WeaponContext,
  ) {
    return { ...resolve(target, virtual, weaponContext), virtual, weaponContext };
  }

  const training: StatisticContribution = {
    formula: "@pb",
    operation: "add",
    origin: { kind: "base" },
  };
  const actions: AttackAction[] = [
    {
      attack_bonus: withEquipment("attacks.unarmed.attack_bonus", [training]),
      damage: withEquipment("attacks.unarmed.damage", [
        {
          damage_type_id: "e7f365c8-88e0-5f60-8b93-007a0a7c1202",
          formula: "1",
          operation: "add",
          origin: { kind: "base" },
        },
      ]),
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
  const groups = new Map<string, { equippedIds: string[]; firstId: string; weapon: Weapon }>();
  for (const item of inventory.items) {
    const weapon = item.resource;
    if (!item.quantity || weapon?.kind !== "weapon" || !carried.has(item.container_id)) continue;
    const choices = Object.entries(item.choices ?? {}).sort(([a], [b]) => a.localeCompare(b));
    const key = JSON.stringify([weapon.id, choices]);
    const group = groups.get(key) ?? { equippedIds: [], firstId: item.id, weapon };
    if (item.equipped) group.equippedIds.push(item.id);
    groups.set(key, group);
  }
  for (const [key, { equippedIds, firstId, weapon }] of groups) {
    const itemId = equippedIds[0] ?? firstId;
    const proficient =
      proficiencies.weapon_types.some(({ value }) => value === weapon.type) ||
      proficiencies.weapons.some(({ value }) => value === weapon.id) ||
      proficiencies.weapon_filter.some(({ value }) => matchesWeaponFilter(weapon, value));
    const origin: ContributionOrigin = { id: itemId, kind: "equipment" };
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
      const context: WeaponContext = {
        grip: weapon.properties.includes("two-handed") ? "two_handed" : "one_handed",
        itemId,
        weapon,
      };
      const twoHands: WeaponContext = { ...context, grip: "two_handed" };
      const versatile = profile === "melee_weapon" && weapon.damage_versatile;
      const damage = (formula: string, grip: WeaponContext) => {
        const dice = diceFormulaSchema.safeParse(formula);
        const additions = [...modifiers];
        const damage_type_id = weapon.damage_type ?? undefined;
        if (dice.success)
          additions.push({ damage_type_id, formula: dice.data, operation: "add_dice", origin });
        else if (formula.trim())
          additions.push({ damage_type_id, formula, operation: "add", origin });
        return withEquipment(`attacks.${profile}.damage`, additions, grip);
      };
      actions.push({
        attack_bonus: withEquipment(`attacks.${profile}.attack_bonus`, attack, context),
        attack_bonus_versatile: versatile
          ? withEquipment(`attacks.${profile}.attack_bonus`, attack, twoHands)
          : null,
        damage: damage(weapon.damage, context),
        damage_versatile: versatile ? damage(versatile, twoHands) : null,
        equipped: equippedIds.length > 0,
        equipped_ids: equippedIds,
        id: `${key}/${profile}`,
        item_id: itemId,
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
