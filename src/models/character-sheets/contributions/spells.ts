import { z } from "zod";
import { i18nStringSchema } from "~/i18n/i18n-string";
import { creatureAbilitySchema } from "../../types/creature-ability";
import { choiceReferenceSchema } from "../choices/schema";
import { statistics } from "../statistics/definitions";
import { evaluateConditions } from "./conditions";
import type { ActiveSourceCatalogue } from "../../catalogue/catalogue";
import type { ContributionOrigin } from "../contribution";
import type { FormulaValue } from "../formula";

//------------------------------------------------------------------------------
// Spell Grant
//------------------------------------------------------------------------------

export const castingModes = ["ability", "spellcasting", "fixed"] as const;

//------------------------------------------------------------------------------
// Spell Grant Fields
//------------------------------------------------------------------------------

const grantFields = z.object({
  ability: creatureAbilitySchema.optional(),
  attack_bonus: z.number().int().optional(),
  cast_with_slots: z.boolean().optional(),
  cast_without_slots: z.boolean().optional(),
  cast_without_slots_level: z.number().int().min(1).max(9).optional(),
  casting: z.enum(castingModes).optional(),
  notes: i18nStringSchema.optional(),
  preparation: z.enum(["available", "spellbook", "always_prepared"]).optional(),
  save_dc: z.number().int().positive().optional(),
  spell_id: z.uuid(),
});

//------------------------------------------------------------------------------
// Casting Requirements
//------------------------------------------------------------------------------

function validCasting(value: Omit<z.infer<typeof grantFields>, "ability"> & { ability?: string }) {
  const fixed = value.attack_bonus !== undefined || value.save_dc !== undefined;
  switch (value.casting ?? "ability") {
    case "ability":
      return !!value.ability && !fixed;
    case "fixed":
      return !value.ability && fixed;
    case "spellcasting":
      return !value.ability && !fixed;
  }
}

//------------------------------------------------------------------------------
// Spell Grant Schema
//------------------------------------------------------------------------------

export const spellGrantSchema = grantFields.refine(validCasting);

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
  value: grantFields
    .extend({
      ability: creatureAbilitySchema.or(choiceReferenceSchema).optional(),
      spell_id: z.uuid().or(choiceReferenceSchema),
    })
    .refine(validCasting),
});

//------------------------------------------------------------------------------
// Compute Spells
//------------------------------------------------------------------------------

export function computeSpells(
  entries: (SpellContribution & { origin: ContributionOrigin })[],
  values: Record<string, FormulaValue>,
  catalogue?: ActiveSourceCatalogue,
) {
  const active = evaluateConditions(entries, values).filter((entry) => entry.status === "applied");
  const abilities = [
    ...new Set(active.flatMap(({ value }) => (value.ability ? [value.ability] : []))),
  ];
  return active.map(({ origin, value }) => {
    const { ability, casting = "ability", notes, spell_id } = value;
    const options = casting === "spellcasting" && abilities.length ? abilities : [ability];
    const casting_options = options.map((stat) => {
      if (casting === "fixed")
        return { ability: undefined, attack_bonus: value.attack_bonus, save_dc: value.save_dc };
      const modifier = stat ? values[statistics[`abilities.${stat}.modifier`].variable] : 0;
      const pb = values["@pb"];
      const bonus =
        typeof modifier === "number" && typeof pb === "number" ? modifier + pb : undefined;
      return {
        ability: stat,
        attack_bonus: bonus,
        save_dc: bonus === undefined ? undefined : 8 + bonus,
      };
    });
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
      casting,
      casting_options,
      notes,
      origin,
      preparation: cantrip ? undefined : (value.preparation ?? "always_prepared"),
      spell_id,
    };
  });
}
