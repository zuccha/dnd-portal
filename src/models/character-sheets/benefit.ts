import { z } from "zod";
import { i18nStringSchema } from "~/i18n/i18n-string";
import { contributionWithTargetSchema } from "./character-sheet";
import { choiceReferenceSchema, choiceSchema, optionRequirementSchema } from "./choices/schema";
import { contributionSchema } from "./contribution";
import { spellTemplateSchema } from "./contributions/spells";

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

export const rechargeSchema = z.enum(["short_rest", "long_rest", "dawn", "none"]);
//------------------------------------------------------------------------------
// Benefit Contribution Templates
//------------------------------------------------------------------------------

export const benefitContributionSchema = z.union([
  contributionWithTargetSchema,
  z.object({
    condition: z.string().optional(),
    operation: z.literal("grant"),
    target: z.literal("feats"),
    value: choiceReferenceSchema,
  }),
  spellTemplateSchema,
  contributionSchema.and(
    z.object({
      target: z.union([
        z.templateLiteral([
          "skills.",
          z.string().regex(/#[a-zA-Z_]\w*(?:\/[a-zA-Z_]\w*)?(?::[a-zA-Z_]\w*)?/),
          ".",
          z.enum(["modifier", "proficiency", "passive"]),
        ]),
        z.templateLiteral([
          "abilities.",
          z.string().regex(/#[a-zA-Z_]\w*(?:\/[a-zA-Z_]\w*)?(?::[a-zA-Z_]\w*)?/),
          ".",
          z.enum(["score", "maximum", "modifier", "save", "save_proficiency"]),
        ]),
      ]),
    }),
  ),
  z.object({
    condition: z.string().optional(),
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
]);

//------------------------------------------------------------------------------
// Benefit
//------------------------------------------------------------------------------

export const benefitSchema = z
  .object({
    activation: z.object({ type: activationTypeSchema }).optional(),
    condition: z.string().trim().min(1).optional(),
    contributions: z.array(benefitContributionSchema).default([]),
    description: i18nStringSchema.default({}),
    id: z.uuid(),
    minimum_level: z.number().int().positive().optional(),
    name: i18nStringSchema,
    description_variants: z
      .array(z.object({ condition: z.string().trim().min(1), description: i18nStringSchema }))
      .optional(),
    group: optionRequirementSchema.optional(),
    uses: z
      .object({ maximum: z.string().trim().min(1).optional(), recharge: rechargeSchema })
      .optional(),
  })
  .refine(({ activation, uses }) => !uses || !!activation, {
    path: ["activation"],
    message: "Limited uses require an activation type",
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
});
export type BenefitData = z.infer<typeof benefitDataSchema>;
