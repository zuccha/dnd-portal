import { z } from "zod";
import { creatureAbilitySchema } from "../../types/creature-ability";
import { choiceReferenceSchema } from "../choices/schema";
import { evaluateConditions } from "./conditions";
import type { ActiveSourceCatalogue } from "../../catalogue/catalogue";
import type { ContributionOrigin } from "../contribution";

//------------------------------------------------------------------------------
// Spell Grant
//------------------------------------------------------------------------------

export const spellGrantSchema = z.object({
  ability: creatureAbilitySchema,
  cast_with_slots: z.boolean().optional(),
  cast_without_slots: z.boolean().optional(),
  cast_without_slots_level: z.number().int().min(1).max(9).optional(),
  class_id: z.uuid().optional(),
  preparation: z.enum(["available", "spellbook", "always_prepared"]).optional(),
  spell_id: z.uuid(),
});

//------------------------------------------------------------------------------
// Spell Contribution
//------------------------------------------------------------------------------

export const spellContributionSchema = z.object({
  condition: z.string().trim().min(1).optional(),
  operation: z.literal("grant"),
  target: z.literal("spells"),
  value: spellGrantSchema,
});
export type SpellContribution = z.infer<typeof spellContributionSchema>;

//------------------------------------------------------------------------------
// Spell Template
//------------------------------------------------------------------------------

export const spellTemplateSchema = spellContributionSchema.extend({
  value: spellGrantSchema.extend({
    ability: creatureAbilitySchema.or(choiceReferenceSchema),
    spell_id: z.uuid().or(choiceReferenceSchema),
  }),
});

//------------------------------------------------------------------------------
// Compute Spells
//------------------------------------------------------------------------------

export function computeSpells(
  entries: (SpellContribution & { origin: ContributionOrigin })[],
  values: Record<string, number>,
  catalogue?: ActiveSourceCatalogue,
) {
  return evaluateConditions(entries, values)
    .filter((entry) => entry.status === "applied")
    .map(({ origin, value }) => {
      const { ability, class_id, spell_id } = value;
      const spell = catalogue?.spell.get(spell_id);
      const cantrip = spell?.level === 0;
      return {
        ability,
        cast_with_slots: cantrip ? undefined : (value.cast_with_slots ?? true),
        cast_without_slots: cantrip ? undefined : (value.cast_without_slots ?? false),
        cast_without_slots_level:
          !cantrip && value.cast_without_slots
            ? (value.cast_without_slots_level ?? spell?.level)
            : undefined,
        class_id,
        origin,
        preparation: cantrip ? undefined : (value.preparation ?? "always_prepared"),
        spell_id,
      };
    });
}
