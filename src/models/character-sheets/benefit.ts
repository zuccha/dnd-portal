import { z } from "zod";
import { i18nStringSchema } from "~/i18n/i18n-string";
import { contributionWithTargetSchema } from "./character-sheet";
import { choiceReferenceSchema } from "./choices/schema";
import { contributionSchema } from "./contribution";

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
  contributionSchema.and(
    z.object({
      target: z.union([
        z.templateLiteral([
          "skills.",
          z.string().regex(/#[a-zA-Z_]\w*(?::[a-zA-Z_]\w*)?/),
          ".",
          z.enum(["modifier", "proficiency", "passive"]),
        ]),
        z.templateLiteral([
          "abilities.",
          z.string().regex(/#[a-zA-Z_]\w*(?::[a-zA-Z_]\w*)?/),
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
    name: i18nStringSchema,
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
