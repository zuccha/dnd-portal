import { z } from "zod";
import { i18nStringSchema } from "~/i18n/i18n-string";
import { creatureAbilitySchema } from "../../types/creature-ability";
import { creatureSkillSchema } from "../../types/creature-skill";
import { featCategorySchema } from "../../types/feat-category";
import { resourceKindSchema } from "../../types/resource-kind";
import { spellLevelSchema } from "../../types/spell-level";
import { spellSchoolSchema } from "../../types/spell-school";

//------------------------------------------------------------------------------
// Choice Keys
//------------------------------------------------------------------------------

const key = z.string().regex(/^[a-zA-Z_]\w*$/);
export const choiceReferenceSchema = z
  .string()
  .regex(/^#[a-zA-Z_]\w*(?:\/[a-zA-Z_]\w*)?(?::[a-zA-Z_]\w*)?$/);

//------------------------------------------------------------------------------
// Option Fields
//------------------------------------------------------------------------------

const field = z.object({ key, name: i18nStringSchema });
export const choiceFieldSchema = z.discriminatedUnion("type", [
  field.extend({ type: z.literal("number") }),
  field.extend({ kind: resourceKindSchema, type: z.literal("resource") }),
  field.extend({ enum: z.enum(["skill", "ability"]), type: z.literal("enum") }),
]);
export type ChoiceField = z.infer<typeof choiceFieldSchema>;

//------------------------------------------------------------------------------
// Choice Options
//------------------------------------------------------------------------------

const option = field.extend({
  id: z.uuid(),
  values: z.record(key, z.union([z.string(), z.number()])).default({}),
});
export type ChoiceOption = z.infer<typeof option>;

//------------------------------------------------------------------------------
// Choice
//------------------------------------------------------------------------------

export const optionRequirementSchema = z.object({ choice_id: z.uuid(), option_id: z.uuid() });

//------------------------------------------------------------------------------
// Choice Definition
//------------------------------------------------------------------------------

const source = z.object({ key: key.optional() });
export const choiceSourceSchema = z.union([
  source.extend({
    fields: z.array(choiceFieldSchema).default([]),
    options: z.array(option).min(1),
    type: z.literal("explicit"),
  }),
  source.extend({
    default_ids: z.array(z.uuid()).optional(),
    filters: z
      .object({
        categories: z.array(featCategorySchema).optional(),
        class_ids: z.array(z.uuid()).optional(),
        levels: z.array(spellLevelSchema).optional(),
        schools: z.array(spellSchoolSchema).optional(),
      })
      .optional(),
    kind: resourceKindSchema,
    resource_ids: z.array(z.uuid()),
    type: z.literal("resource"),
  }),
  source.extend({
    enum: z.literal("skill"),
    type: z.literal("enum"),
    values: z.array(creatureSkillSchema),
  }),
  source.extend({
    enum: z.literal("ability"),
    type: z.literal("enum"),
    values: z.array(creatureAbilitySchema),
  }),
]);
export type ChoiceSource = z.infer<typeof choiceSourceSchema>;

//------------------------------------------------------------------------------
// Choice
//------------------------------------------------------------------------------

export const choiceSchema = field.extend({
  condition: z.string().trim().min(1).optional(),
  count: z.number().int().positive(),
  description: i18nStringSchema.default({}),
  id: z.uuid(),
  requires_option: optionRequirementSchema.optional(),
  sources: z
    .array(choiceSourceSchema)
    .min(1)
    .refine((sources) => new Set(sources.map((s) => s.key)).size === sources.length),
});
export type Choice = z.infer<typeof choiceSchema>;

//------------------------------------------------------------------------------
// Choice Answers
//------------------------------------------------------------------------------

export const answersSchema = z.record(z.uuid(), z.array(z.string())).default({});
export type Answers = z.infer<typeof answersSchema>;

//------------------------------------------------------------------------------
// Choice Replacement Rules
//------------------------------------------------------------------------------

export const replacementRuleSchema = z.object({
  choice_ids: z
    .array(z.uuid())
    .min(1)
    .refine((ids) => new Set(ids).size === ids.length),
  condition: z.string().trim().min(1).optional(),
  count: z.number().int().positive(),
  trigger: z.enum(["level_up", "long_rest", "short_rest"]),
});
export type ReplacementRule = z.infer<typeof replacementRuleSchema>;

//------------------------------------------------------------------------------
// Replacement Rule List
//------------------------------------------------------------------------------

export const replacementRulesSchema = z.array(replacementRuleSchema).default([]);
