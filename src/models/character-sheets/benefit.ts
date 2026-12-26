import { z } from "zod";
import { i18nStringSchema } from "~/i18n/i18n-string";
import { contributionWithTargetSchema } from "./character-sheet";

//------------------------------------------------------------------------------
// Benefit
//------------------------------------------------------------------------------

export const benefitSchema = z.object({
  condition: z.string().trim().min(1).optional(),
  contributions: z.array(contributionWithTargetSchema).default([]),
  description: i18nStringSchema.default({}),
  id: z.uuid(),
  name: i18nStringSchema,
});

export type Benefit = z.infer<typeof benefitSchema>;
