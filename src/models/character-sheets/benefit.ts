import { z } from "zod";
import { i18nStringSchema } from "~/i18n/i18n-string";
import { timeUnitSchema } from "~/measures/time";
import { contributionWithTargetSchema } from "./character-sheet";
import { choiceReferenceSchema, choiceSchema, optionRequirementSchema } from "./choices/schema";
import { contributionSchema, diceFormulaSchema, rollOperationSchema } from "./contribution";
import { spellTemplateSchema } from "./contributions/spells";
import { attackSelectorTargetSchema, selectedAttackTargets } from "./statistics/definitions";

//------------------------------------------------------------------------------
// Benefit Activation
//------------------------------------------------------------------------------

export const activationTypeSchema = z.enum([
  "action",
  "bonus_action",
  "free",
  "reaction",
  "special",
]);

//------------------------------------------------------------------------------
// Benefit Recharge
//------------------------------------------------------------------------------

export const rechargeEventSchema = z.enum([
  "turn_start",
  "own_turn_start",
  "initiative",
  "short_rest",
  "long_rest",
  "dawn",
  "dusk",
  "interval",
  "random_interval",
]);
export type RechargeEvent = z.infer<typeof rechargeEventSchema>;

//------------------------------------------------------------------------------
// Recharge Rule
//------------------------------------------------------------------------------

export const rechargeSchema = z
  .object({
    amount: z.string().trim().optional(),
    condition: z.string().trim().optional(),
    dice: diceFormulaSchema.optional(),
    event: rechargeEventSchema,
    interval: z.int().positive().optional(),
    unit: timeUnitSchema.optional(),
  })
  .refine(({ event, interval }) => (event === "interval") === (interval !== undefined), {
    path: ["interval"],
  })
  .refine(({ dice, event }) => (event === "random_interval") === (dice !== undefined), {
    path: ["dice"],
  })
  .refine(({ event, unit }) => (event === "random_interval") === (unit !== undefined), {
    path: ["unit"],
  });
export type Recharge = z.infer<typeof rechargeSchema>;

//------------------------------------------------------------------------------
// Ability and Skill Selectors
//------------------------------------------------------------------------------

const statisticSelector = z
  .string()
  .regex(/(?:all|#[a-zA-Z_]\w*(?:\/[a-zA-Z_]\w*)?(?::[a-zA-Z_]\w*)?)/);

//------------------------------------------------------------------------------
// Benefit Contribution Templates
//------------------------------------------------------------------------------

export const benefitContributionSchema = z
  .union([
    contributionWithTargetSchema,
    z.object({
      condition: z.string().optional(),
      operation: z.literal("grant"),
      target: z.literal("feats"),
      value: choiceReferenceSchema,
    }),
    spellTemplateSchema,
    contributionSchema
      .and(z.object({ target: attackSelectorTargetSchema }))
      .refine((entry) =>
        selectedAttackTargets(entry.target)?.some(
          (target) => contributionWithTargetSchema.safeParse({ ...entry, target }).success,
        ),
      ),
    contributionSchema
      .refine((entry) => !entry.target_filters?.length)
      .refine((entry) => !("damage_type_id" in entry && entry.damage_type_id))
      .and(
        z.object({
          target: z.union([
            z.templateLiteral([
              "skills.",
              statisticSelector,
              ".",
              z.enum(["modifier", "proficiency", "passive"]),
            ]),
            z.templateLiteral([
              "abilities.",
              statisticSelector,
              ".",
              z.enum(["score", "maximum", "modifier", "save", "save_proficiency"]),
            ]),
          ]),
        }),
      )
      .refine(
        ({ operation, target }) =>
          !rollOperationSchema.safeParse(operation).success || /\.(modifier|save)$/.test(target),
        { path: ["target"] },
      ),
    z.object({
      condition: z.string().optional(),
      is_situational: z.boolean().optional(),
      operation: z.enum(["resistance", "immunity", "vulnerability", "revoke"]),
      target: z.enum(["condition_defenses", "damage_defenses"]),
      value: choiceReferenceSchema,
    }),
    z.object({
      condition: z.string().optional(),
      operation: z.enum(["grant", "revoke"]),
      target: z.enum([
        "proficiencies.armor_ids",
        "proficiencies.weapon_ids",
        "proficiencies.tool_ids",
        "proficiencies.language_ids",
      ]),
      value: choiceReferenceSchema,
    }),
  ])
  .and(z.object({ circumstance: i18nStringSchema.optional() }));

//------------------------------------------------------------------------------
// Resource Counters
//------------------------------------------------------------------------------

export const counterSchema = z.object({
  id: z.uuid(),
  key: z.string().regex(/^[a-zA-Z_]\w*$/),
  maximum: z.string().trim().min(1).optional(),
  name: i18nStringSchema,
  recharge: z.array(rechargeSchema).default([]),
});
export type Counter = z.infer<typeof counterSchema>;

//------------------------------------------------------------------------------
// Counter List
//------------------------------------------------------------------------------

export const counterListSchema = z.array(counterSchema).default([]);

//------------------------------------------------------------------------------
// Benefit
//------------------------------------------------------------------------------

export const benefitSchema = z
  .object({
    activation: z.object({ type: activationTypeSchema }).optional(),
    circumstance: i18nStringSchema.optional(),
    condition: z.string().trim().min(1).optional(),
    contributions: z.array(benefitContributionSchema).default([]),
    description: i18nStringSchema.default({}),
    hide_name: z.boolean().optional(),
    id: z.uuid(),
    minimum_level: z.number().int().positive().optional(),
    name: i18nStringSchema,
    description_variants: z
      .array(z.object({ condition: z.string().trim().min(1), description: i18nStringSchema }))
      .optional(),
    group: optionRequirementSchema.optional(),
    counter_ids: z.array(z.uuid()).optional(),
  })
  .refine(({ activation, counter_ids }) => !counter_ids?.length || !!activation, {
    path: ["activation"],
    message: "Counters require an activation type",
  });

export type Benefit = z.infer<typeof benefitSchema>;

//------------------------------------------------------------------------------
// Benefit Contribution
//------------------------------------------------------------------------------
export type BenefitContribution = Benefit["contributions"][number];

//------------------------------------------------------------------------------
// Benefit List
//------------------------------------------------------------------------------

export const benefitListSchema = z.array(benefitSchema).default([]);

//------------------------------------------------------------------------------
// Choice List
//------------------------------------------------------------------------------

export const choiceListSchema = z.array(choiceSchema).default([]);

//------------------------------------------------------------------------------
// Benefit Editor Data
//------------------------------------------------------------------------------

export const benefitDataSchema = z.object({
  benefits: benefitListSchema,
  choices: choiceListSchema,
  counters: counterListSchema,
});
export type BenefitData = z.infer<typeof benefitDataSchema>;
