import { z } from "zod";
import { i18nStringSchema } from "~/i18n/i18n-string";
import { weaponFilterSchema } from "../resources/equipment/weapons/weapon-filter";
import { armorTypeSchema } from "../types/armor-type";
import { creatureAbilitySchema } from "../types/creature-ability";
import { creatureAlignmentSchema } from "../types/creature-alignment";
import { creatureSizeSchema } from "../types/creature-size";
import { creatureSkillSchema } from "../types/creature-skill";
import { dieTypeSchema } from "../types/die-type";
import { weaponTypeSchema } from "../types/weapon-type";
import { answersSchema } from "./choices/schema";
import { contributionSchema, rollOperationSchema } from "./contribution.ts";
import { currencyBalancesSchema, currencyContributionSchema } from "./contributions/currencies";
import { speedExemptionSchema } from "./contributions/speed";
import { spellContributionSchema } from "./contributions/spells";
import { illuminationSchema } from "./illumination";
import { inventoryItemSchema, mergeInventoryItems } from "./inventory";
import {
  characterStatisticSchema,
  statistics,
  type CharacterStatistic,
} from "./statistics/definitions";
import { filterKinds } from "./target-filters";

//------------------------------------------------------------------------------
// Bardic Inspiration Die
//------------------------------------------------------------------------------

export const bardicInspirationDieSchema = dieTypeSchema.exclude(["d20"]);

//------------------------------------------------------------------------------
// Statistic Targets
//------------------------------------------------------------------------------

export {
  characterStatisticSchema,
  rollTargetSchema,
  type CharacterStatistic,
} from "./statistics/definitions";

//------------------------------------------------------------------------------
// Roll Operations
//------------------------------------------------------------------------------

export function rollOperationsFor(target: CharacterStatistic): string[] {
  const roll = statistics[target].roll;
  if (roll === "dice") return ["add_dice", "subtract_dice"];
  return roll ? rollOperationSchema.options : [];
}

//------------------------------------------------------------------------------
// Statistic With Target
//------------------------------------------------------------------------------

const statisticWithTargetSchema = contributionSchema
  .and(z.object({ target: characterStatisticSchema }))
  .refine(
    ({ target, target_filters }) =>
      !target_filters?.length ||
      target_filters.every((group) =>
        group.all.every((filter) => filterKinds(target, true).includes(filter.kind)),
      ),
    { path: ["target_filters"] },
  )
  .refine(
    (entry) =>
      !("damage_type_id" in entry && entry.damage_type_id) || entry.target.endsWith(".damage"),
    { path: ["damage_type_id"] },
  )
  .refine(
    ({ operation, target }) =>
      !rollOperationSchema.safeParse(operation).success ||
      rollOperationsFor(target).includes(operation),
    { message: "Roll effects require a rollable statistic", path: ["target"] },
  );

//------------------------------------------------------------------------------
// Character Defense
//------------------------------------------------------------------------------

export const characterDefenseSchema = z.enum(["immunity", "resistance", "vulnerability"]);

export type CharacterDefense = z.infer<typeof characterDefenseSchema>;

//------------------------------------------------------------------------------
// Defense Contribution
//------------------------------------------------------------------------------

const defenseOperation = z.object({
  circumstance: i18nStringSchema.optional(),
  condition: z.string().trim().min(1).optional(),
  except: z.array(z.uuid()).optional(),
  is_situational: z.boolean().optional(),
  operation: characterDefenseSchema.or(z.literal("revoke")),
  value: z.uuid().or(z.literal("all")),
});

//------------------------------------------------------------------------------
// Defense Targets
//------------------------------------------------------------------------------

const defenseContributionSchema = z.discriminatedUnion("target", [
  defenseOperation.extend({ target: z.literal("condition_defenses") }),
  defenseOperation.extend({ target: z.literal("damage_defenses") }),
]);

export type DefenseContribution = z.infer<typeof defenseContributionSchema>;

//------------------------------------------------------------------------------
// Proficiency Contribution
//------------------------------------------------------------------------------

const proficiencyOperation = z.object({
  condition: z.string().trim().min(1).optional(),
  operation: z.enum(["grant", "revoke"]),
});

//------------------------------------------------------------------------------
// Proficiency Contribution Schema
//------------------------------------------------------------------------------

const proficiencyContributionSchema = z.discriminatedUnion("target", [
  proficiencyOperation.extend({
    target: z.literal("proficiencies.weapon_filter"),
    value: weaponFilterSchema,
  }),
  proficiencyOperation.extend({
    target: z.literal("proficiencies.armor_types"),
    value: armorTypeSchema,
  }),
  proficiencyOperation.extend({
    target: z.literal("proficiencies.weapon_types"),
    value: weaponTypeSchema,
  }),
  proficiencyOperation.extend({ target: z.literal("proficiencies.armor_ids"), value: z.uuid() }),
  proficiencyOperation.extend({ target: z.literal("proficiencies.language_ids"), value: z.uuid() }),
  proficiencyOperation.extend({ target: z.literal("proficiencies.tool_ids"), value: z.uuid() }),
  proficiencyOperation.extend({ target: z.literal("proficiencies.weapon_ids"), value: z.uuid() }),
]);

export type ProficiencyContribution = z.infer<typeof proficiencyContributionSchema>;

//------------------------------------------------------------------------------
// Character Trait Contribution
//------------------------------------------------------------------------------

const traitOperation = z.object({
  condition: z.string().trim().min(1).optional(),
  operation: z.literal("set"),
});

//------------------------------------------------------------------------------
// Size Steps
//------------------------------------------------------------------------------

export const sizeSteps = ["1", "2", "3", "4", "5"] as const;

//------------------------------------------------------------------------------
// Trait Contributions
//------------------------------------------------------------------------------

const sizeAdjustment = traitOperation.extend({
  operation: z.enum(["increase", "decrease"]),
  value: z.enum(sizeSteps),
});

//------------------------------------------------------------------------------
// Trait Contribution Schema
//------------------------------------------------------------------------------

const traitContributionSchema = z.union([
  traitOperation.extend({ target: z.literal("alignment"), value: creatureAlignmentSchema }),
  traitOperation.extend({ target: z.literal("size"), value: creatureSizeSchema }),
  traitOperation.extend({
    target: z.literal("carrying_capacity.size"),
    value: z.union([creatureSizeSchema, z.literal("@size")]),
  }),
  sizeAdjustment.extend({ target: z.literal("size") }),
  sizeAdjustment.extend({ target: z.literal("carrying_capacity.size") }),
]);

export type TraitContribution = z.infer<typeof traitContributionSchema>;

//------------------------------------------------------------------------------
// Feat Contribution
//------------------------------------------------------------------------------

const featContributionSchema = z.object({
  acquired_level: z.int().positive().optional(),
  condition: z.string().optional(),
  operation: z.literal("grant"),
  target: z.literal("feats"),
  value: z.uuid(),
});

export type FeatContribution = z.infer<typeof featContributionSchema>;

//------------------------------------------------------------------------------
// Contribution With Target
//------------------------------------------------------------------------------

export const contributionWithTargetSchema = z.union([
  currencyContributionSchema,
  defenseContributionSchema,
  featContributionSchema,
  proficiencyContributionSchema,
  speedExemptionSchema,
  spellContributionSchema,
  statisticWithTargetSchema,
  traitContributionSchema,
]);

export type ContributionWithTarget = z.infer<typeof contributionWithTargetSchema>;

//------------------------------------------------------------------------------
// Custom Contribution
//------------------------------------------------------------------------------

export const customContributionSchema = z
  .union([
    contributionWithTargetSchema,
    z.object({
      grant_path: z.string().min(1),
      operation: z.literal("revoke"),
      target: z.literal("feats"),
      value: z.uuid(),
    }),
  ])
  .and(
    z.object({
      description: z.string().default(""),
      id: z.uuid(),
    }),
  )
  .refine(
    (entry) =>
      !(
        "target_filters" in entry &&
        entry.target_filters?.some((group) => group.all.some((f) => f.kind === "self"))
      ),
    { path: ["target_filters"] },
  );

export type CustomContribution = z.infer<typeof customContributionSchema>;

//------------------------------------------------------------------------------
// Character Sheet Level
//------------------------------------------------------------------------------

export const characterSheetLevelSchema = z.object({
  class_id: z.uuid(),
  hit_die_spent: z.boolean().default(false),
  hit_points: z.number().int().positive(),
  hit_points_method: z.enum(["maximum", "average", "roll"]),
  subclass_id: z.uuid().nullable().default(null),
});

export type CharacterSheetLevel = z.infer<typeof characterSheetLevelSchema>;

//------------------------------------------------------------------------------
// Death Saves
//------------------------------------------------------------------------------

const deathSaveRow = z.tuple([z.boolean(), z.boolean(), z.boolean()]);

export const deathSavesSchema = z
  .object({ failures: deathSaveRow, successes: deathSaveRow })
  .default({ failures: [false, false, false], successes: [false, false, false] });

export type DeathSaves = z.infer<typeof deathSavesSchema>;

//------------------------------------------------------------------------------
// Character Sheet
//------------------------------------------------------------------------------

export const characterSheetSchema = z.object({
  // Sheet identifiers
  id: z.uuid(),
  source_id: z.uuid(),

  // Character identity
  image_url: z.string().optional(),
  name: z.string().trim().min(1),

  // Origins
  appearance: z.string().default(""),
  bonds: z.string().default(""),
  history: z.string().default(""),
  personality: z.string().default(""),

  background: z
    .object({
      ability_increases: z
        .partialRecord(creatureAbilitySchema, z.union([z.literal(1), z.literal(2)]))
        .refine(
          (scores) => Object.values(scores).reduce<number>((sum, value) => sum + value, 0) <= 3,
        )
        .default({}),
      choices: answersSchema,
      equipment_indices: z.array(z.number().int().nonnegative().nullable()).default([]),
      id: z.uuid(),
      tool_variant_id: z.uuid().nullable().default(null),
    })
    .nullable()
    .default(null),
  species: z
    .object({
      choices: answersSchema,
      id: z.uuid(),
      size: creatureSizeSchema.nullable().default(null),
    })
    .nullable()
    .default(null),

  // Answers keyed by the granting path, not the feat alone
  feat_choices: z.record(z.string(), answersSchema).default({}),

  // Class progression
  levels: z.array(characterSheetLevelSchema).default([]),

  // Inventory
  inventory: z
    .object({
      containers: z
        .array(z.object({ carried: z.boolean(), id: z.uuid(), name: z.string().trim().min(1) }))
        .default([]),
      currency: currencyBalancesSchema.default({}),
      items: z.array(inventoryItemSchema).default([]),
      track_coin_weight: z.boolean().default(true),
    })
    .refine(({ containers, items }) => {
      const parents = new Map(items.map((item) => [item.id, item.container_id]));
      const ids = new Set([...parents.keys(), ...containers.map((c) => c.id)]);
      if (ids.size !== items.length + containers.length) return false;
      return items.every((item) => {
        const seen = new Set([item.id]);
        let parent = item.container_id;
        while (parent) {
          if (seen.has(parent) || !ids.has(parent)) return false;
          seen.add(parent);
          parent = parents.get(parent) ?? null;
        }
        return true;
      });
    })
    .transform((inventory) => ({ ...inventory, items: mergeInventoryItems(inventory.items) }))
    .prefault({}),

  // Hit points
  hit_points: z
    .object({
      current: z.number().int().nonnegative(),
      temporary: z.number().int().nonnegative(),
    })
    .default({ current: 0, temporary: 0 }),

  // Inspiration
  inspiration: z
    .object({
      bardic: bardicInspirationDieSchema.nullable(),
      heroic: z.boolean(),
    })
    .default({ bardic: null, heroic: false }),

  // Benefit usage
  spent_uses: z
    .record(z.string().min(1), z.union([z.number().int().nonnegative(), z.array(z.boolean())]))
    .default({}),

  // Death saves
  death_saves: deathSavesSchema,

  // Environment
  illumination: illuminationSchema.default(null),

  // Conditions
  conditions: z
    .array(z.object({ condition_id: z.uuid(), level: z.number().int().positive() }))
    .default([]),

  // Display preferences
  passive_skills: z.array(creatureSkillSchema).default(["insight", "investigation", "perception"]),

  // Contributions
  base: z.array(contributionWithTargetSchema).default([]),
  custom: z.array(customContributionSchema).default([]),
});

export type CharacterSheet = z.infer<typeof characterSheetSchema>;
