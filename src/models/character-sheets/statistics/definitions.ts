import { z } from "zod";
import { creatureAbilities } from "../../types/creature-ability";
import { creatureSkills, skillToAbility } from "../../types/creature-skill";
import { equipmentReferences } from "../equipment-variables";
import { illuminationReferences } from "../illumination";

//------------------------------------------------------------------------------
// Statistic Definition
//------------------------------------------------------------------------------

type Definition = {
  default?: string;
  maximum?: string;
  measure?: "distance" | "weight";
  roll?: true | "dice";
  variable: string;
};

//------------------------------------------------------------------------------
// Repeated Statistics
//------------------------------------------------------------------------------

function repeated<P extends string, K extends string, F extends string>(
  prefix: P,
  keys: readonly K[],
  define: (key: K) => Record<F, Definition>,
) {
  const result: Record<string, Definition> = {};
  for (const key of keys) {
    const fields = define(key);
    for (const field in fields) result[`${prefix}.${key}.${field}`] = fields[field];
  }
  return result as Record<`${P}.${K}.${F}`, Definition>;
}

//------------------------------------------------------------------------------
// Ability and Skill Statistics
//------------------------------------------------------------------------------

function abilityVariable(ability: string) {
  return `@${ability.slice(0, 3)}`;
}

//------------------------------------------------------------------------------
// Physical Attack Profiles
//------------------------------------------------------------------------------

const physicalAttackProfiles = [
  "unarmed",
  "melee_weapon",
  "thrown_weapon",
  "ranged_weapon",
] as const;

//------------------------------------------------------------------------------
// Attack Profiles
//------------------------------------------------------------------------------

export const attackProfiles = physicalAttackProfiles;
export type AttackProfile = (typeof attackProfiles)[number];

//------------------------------------------------------------------------------
// Attack Selectors
//------------------------------------------------------------------------------

const attackSelectors = {
  all: attackProfiles,
  all_physical: physicalAttackProfiles,
};

//------------------------------------------------------------------------------
// Aggregate Attack Targets
//------------------------------------------------------------------------------

export const attackSelectorTargetSchema = z.enum(
  (Object.keys(attackSelectors) as (keyof typeof attackSelectors)[]).flatMap((selector) =>
    (["attack_bonus", "damage", "save_dc"] as const).map(
      (field) => `attacks.${selector}.${field}` as const,
    ),
  ),
);

//------------------------------------------------------------------------------
// Resolve Attack Selector
//------------------------------------------------------------------------------

export function selectedAttackTargets(target: string) {
  const [group, selector, field] = target.split(".");
  if (group !== "attacks" || !selector || !Object.hasOwn(attackSelectors, selector)) return;
  return attackSelectors[selector as keyof typeof attackSelectors].map(
    (profile) => `attacks.${profile}.${field}` as CharacterStatistic,
  );
}

//------------------------------------------------------------------------------
// Character Statistics
//------------------------------------------------------------------------------

const definitions = {
  ...repeated("abilities", creatureAbilities, (ability) => {
    const score = abilityVariable(ability);
    return {
      maximum: { default: "20", variable: `${score}_max` },
      modifier: { default: `floor((${score} - 10) / 2)`, roll: true, variable: `${score}_mod` },
      save: {
        default: `${score}_mod + floor(${score}_save_prof * @pb)`,
        roll: true,
        variable: `${score}_save`,
      },
      save_proficiency: { default: "0", variable: `${score}_save_prof` },
      score: { default: "10", maximum: `${score}_max`, variable: score },
    };
  }),
  ...repeated("attacks", attackProfiles, (profile) => {
    const modifier = profile === "ranged_weapon" ? "@dex_mod" : "@str_mod";
    return {
      attack_bonus: { default: modifier, roll: true, variable: `@${profile}_attack_bonus` },
      damage: { default: modifier, roll: "dice", variable: `@${profile}_damage` },
      save_dc: { default: `8 + ${modifier}`, variable: `@${profile}_save_dc` },
    };
  }),
  ...repeated("skills", creatureSkills, (skill) => {
    const modifier = `${abilityVariable(skillToAbility[skill])}_mod`;
    return {
      modifier: {
        default: `${modifier} + floor(@${skill}_prof * @pb)`,
        roll: true,
        variable: `@${skill}`,
      },
      passive: { default: `10 + @${skill}`, variable: `@${skill}_passive` },
      proficiency: { default: "0", variable: `@${skill}_prof` },
    };
  }),
  "age": { variable: "@age" },
  "armor_class": { default: "10 + @dex_mod", variable: "@ac" },
  "attunement.maximum": { default: "3", variable: "@max_attunement" },
  "carrying_capacity.drag_lift_push": {
    default: "@str * @carrying_multiplier * 2",
    measure: "weight",
    variable: "@drag_lift_push",
  },
  "carrying_capacity.maximum": {
    default: "@str * @carrying_multiplier",
    measure: "weight",
    variable: "@carrying_capacity",
  },
  "equipment_capacity.accessory": { default: "-1", variable: "@accessory_capacity" },
  "equipment_capacity.armor": { default: "1", variable: "@armor_capacity" },
  "equipment_capacity.cloak": { default: "1", variable: "@cloak_capacity" },
  "equipment_capacity.clothing": { default: "1", variable: "@clothing_capacity" },
  "equipment_capacity.footwear": { default: "1", variable: "@footwear_capacity" },
  "equipment_capacity.gloves": { default: "1", variable: "@gloves_capacity" },
  "equipment_capacity.headwear": { default: "1", variable: "@headwear_capacity" },
  "equipment_capacity.held": { default: "2", variable: "@held_capacity" },
  "height_cm": { measure: "distance", variable: "@height_cm" },
  "hit_points.maximum": { default: "0", variable: "@max_hp" },
  "initiative": { default: "@dex_mod", roll: true, variable: "@initiative" },
  "proficiency_bonus": { default: "2 + floor((@level - 1) / 4)", variable: "@pb" },
  "senses.blindsight": { default: "0", measure: "distance", variable: "@blindsight" },
  "senses.darkvision": { default: "0", measure: "distance", variable: "@darkvision" },
  "senses.tremorsense": { default: "0", measure: "distance", variable: "@tremorsense" },
  "senses.truesight": { default: "0", measure: "distance", variable: "@truesight" },
  "speed.burrow": { default: "0", measure: "distance", variable: "@burrow_speed" },
  "speed.climb": { default: "0", measure: "distance", variable: "@climb_speed" },
  "speed.fly": { default: "0", measure: "distance", variable: "@fly_speed" },
  "speed.swim": { default: "0", measure: "distance", variable: "@swim_speed" },
  "speed.walk": { default: "900", measure: "distance", variable: "@speed" },
  "weight_g": { measure: "weight", variable: "@weight_g" },
} satisfies Record<string, Definition>;

//------------------------------------------------------------------------------
// Character Statistic
//------------------------------------------------------------------------------

export type CharacterStatistic = keyof typeof definitions;

//------------------------------------------------------------------------------
// Statistic Registry
//------------------------------------------------------------------------------

export const statistics: Readonly<Record<CharacterStatistic, Definition>> = definitions;

//------------------------------------------------------------------------------
// Statistic Targets
//------------------------------------------------------------------------------

export const characterStatisticSchema = z.enum(Object.keys(statistics) as CharacterStatistic[]);

//------------------------------------------------------------------------------
// Roll Targets
//------------------------------------------------------------------------------

export const rollTargetSchema = characterStatisticSchema.refine(
  (target) => !!statistics[target].roll,
);
//------------------------------------------------------------------------------
// Speed Exemption Targets
//------------------------------------------------------------------------------

export const speedExemptions = {
  "speed.ignore_armor_penalty": "@ignore_armor_penalty",
  "speed.ignore_encumbrance_penalty": "@ignore_encumbrance_penalty",
} as const;

//------------------------------------------------------------------------------
// Allowed Variables
//------------------------------------------------------------------------------

export const allowedStatisticReferences = {
  ...equipmentReferences,
  ...Object.fromEntries(
    Object.values(speedExemptions).map((variable) => [variable, "boolean" as const]),
  ),
  ...illuminationReferences,
  ...Object.fromEntries(
    [
      ...Object.values(statistics),
      { variable: "@level" },
      { variable: "@carrying_multiplier" },
    ].map(({ variable }) => [variable, "number" as const]),
  ),
};
