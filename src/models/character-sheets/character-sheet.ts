import { z } from "zod";
import { contributionSchema } from "./contribution.ts";
import type { CreatureAbility } from "../types/creature-ability";

//------------------------------------------------------------------------------
// Character Ability
//------------------------------------------------------------------------------

const ability = z.enum([
  "charisma",
  "constitution",
  "dexterity",
  "intelligence",
  "strength",
  "wisdom",
] as const satisfies readonly CreatureAbility[]);

//------------------------------------------------------------------------------
// Character Statistic
//------------------------------------------------------------------------------

export const characterStatisticSchema = z.union([
  z.templateLiteral(["abilities.", ability, ".", z.enum(["maximum", "modifier", "score"])]),
  z.literal("armor_class"),
]);

export type CharacterStatistic = z.infer<typeof characterStatisticSchema>;

//------------------------------------------------------------------------------
// Contribution With Target
//------------------------------------------------------------------------------

export const contributionWithTargetSchema = contributionSchema.and(
  z.object({ target: characterStatisticSchema }),
);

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
// Character Sheet
//------------------------------------------------------------------------------

export const characterSheetSchema = z.object({
  base: z.array(contributionWithTargetSchema).default([]),
  custom: z.array(customContributionSchema).default([]),
  id: z.uuid(),
  name: z.string().trim().min(1),
  source_id: z.uuid(),
});

export type CharacterSheet = z.infer<typeof characterSheetSchema>;
