import { z } from "zod";
import { armorTypeSchema } from "../types/armor-type";
import { creatureAbilitySchema } from "../types/creature-ability";
import { creatureAlignmentSchema } from "../types/creature-alignment";
import { creatureSizeSchema } from "../types/creature-size";
import { creatureSkillSchema } from "../types/creature-skill";
import { weaponTypeSchema } from "../types/weapon-type";
import { contributionSchema, rollOperationSchema } from "./contribution.ts";

//------------------------------------------------------------------------------
// Character Statistic
//------------------------------------------------------------------------------

export const characterStatisticSchema = z.union([
  z.templateLiteral([
    "abilities.",
    creatureAbilitySchema,
    ".",
    z.enum(["maximum", "modifier", "save", "save_proficiency", "score"]),
  ]),
  z.enum([
    "age",
    "armor_class",
    "height_cm",
    "hit_points.maximum",
    "initiative",
    "proficiency_bonus",
    "weight_g",
  ]),
  z.templateLiteral(["senses.", z.enum(["blindsight", "darkvision", "tremorsense", "truesight"])]),
  z.templateLiteral(["speed.", z.enum(["burrow", "climb", "fly", "swim", "walk"])]),
  z.templateLiteral([
    "skills.",
    creatureSkillSchema,
    ".",
    z.enum(["modifier", "passive", "proficiency"]),
  ]),
]);

export type CharacterStatistic = z.infer<typeof characterStatisticSchema>;

//------------------------------------------------------------------------------
// Roll Target
//------------------------------------------------------------------------------

export const rollTargetSchema = z.union([
  z.literal("initiative"),
  z.templateLiteral(["abilities.", creatureAbilitySchema, ".", z.enum(["modifier", "save"])]),
  z.templateLiteral(["skills.", creatureSkillSchema, ".modifier"]),
]);

//------------------------------------------------------------------------------
// Statistic With Target
//------------------------------------------------------------------------------

const statisticWithTargetSchema = contributionSchema
  .and(z.object({ target: characterStatisticSchema }))
  .refine(
    ({ operation, target }) =>
      !rollOperationSchema.safeParse(operation).success ||
      rollTargetSchema.safeParse(target).success,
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
  condition: z.string().trim().min(1).optional(),
  operation: characterDefenseSchema.or(z.literal("revoke")),
  value: z.uuid(),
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

const proficiencyContributionSchema = z.discriminatedUnion("target", [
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

const traitContributionSchema = z.discriminatedUnion("target", [
  traitOperation.extend({ target: z.literal("alignment"), value: creatureAlignmentSchema }),
  traitOperation.extend({ target: z.literal("size"), value: creatureSizeSchema }),
]);

export type TraitContribution = z.infer<typeof traitContributionSchema>;

//------------------------------------------------------------------------------
// Contribution With Target
//------------------------------------------------------------------------------

export const contributionWithTargetSchema = z.union([
  defenseContributionSchema,
  proficiencyContributionSchema,
  statisticWithTargetSchema,
  traitContributionSchema,
]);

export type ContributionWithTarget = z.infer<typeof contributionWithTargetSchema>;

//------------------------------------------------------------------------------
// Custom Contribution
//------------------------------------------------------------------------------

export const customContributionSchema = contributionWithTargetSchema.and(
  z.object({
    description: z.string().default(""),
    id: z.uuid(),
  }),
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
  background_id: z.uuid().nullable().default(null),
  species_id: z.uuid().nullable().default(null),
  species_size: creatureSizeSchema.nullable().default(null),

  // Class progression
  levels: z.array(characterSheetLevelSchema).default([]),

  // Equipment
  shield_equipped: z.boolean().default(false),

  // Hit points
  hit_points: z
    .object({
      current: z.number().int().nonnegative(),
      temporary: z.number().int().nonnegative(),
    })
    .default({ current: 0, temporary: 0 }),

  // Death saves
  death_saves: deathSavesSchema,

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
