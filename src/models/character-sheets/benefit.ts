import { z } from "zod";
import { i18nStringSchema } from "~/i18n/i18n-string";
import { contributionWithTargetSchema } from "./character-sheet";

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
// Benefit
//------------------------------------------------------------------------------

export const benefitSchema = z
  .object({
    activation: z.object({ type: activationTypeSchema }).optional(),
    condition: z.string().trim().min(1).optional(),
    contributions: z.array(contributionWithTargetSchema).default([]),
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
