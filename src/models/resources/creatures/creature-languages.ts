import { z } from "zod";

//------------------------------------------------------------------------------
// Creature Language Group
//------------------------------------------------------------------------------

const creatureLanguageGroupSchema = z.object({
  additional_count: z.number().int().nonnegative(),
  language_ids: z.array(z.uuid()),
});

export type CreatureLanguageGroup = z.infer<typeof creatureLanguageGroupSchema>;

//------------------------------------------------------------------------------
// Creature Languages
//------------------------------------------------------------------------------

export const creatureLanguagesSchema = z.discriminatedUnion("scope", [
  z.object({ scope: z.literal("none") }),
  z.object({ scope: z.literal("all") }),
  z
    .object({
      scope: z.literal("specific"),
      speaks: creatureLanguageGroupSchema,
      understands_only: creatureLanguageGroupSchema,
    })
    .refine(
      ({ speaks, understands_only }) =>
        !understands_only.language_ids.some((id) => speaks.language_ids.includes(id)),
      { path: ["understands_only", "language_ids"] },
    ),
]);

export type CreatureLanguages = z.infer<typeof creatureLanguagesSchema>;

//------------------------------------------------------------------------------
// Create Specific Creature Languages
//------------------------------------------------------------------------------

export function createSpecificCreatureLanguages() {
  return {
    scope: "specific",
    speaks: { additional_count: 0, language_ids: [] },
    understands_only: { additional_count: 0, language_ids: [] },
  } satisfies CreatureLanguages;
}
