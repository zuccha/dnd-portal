import z from "zod";
import { i18nStringSchema } from "~/i18n/i18n-string";
import { benefitListSchema, choiceListSchema } from "../../character-sheets/benefit";
import { replacementRulesSchema } from "../../character-sheets/choices/schema";
import { characterLevelSchema } from "../../types/character-level";
import { featCategorySchema } from "../../types/feat-category";
import {
  type TranslationFields,
  defaultResource,
  resourceSchema,
  resourceTranslationFields,
} from "../resource";

//------------------------------------------------------------------------------
// Feat
//------------------------------------------------------------------------------

export const featSchema = resourceSchema.extend({
  benefits: benefitListSchema,
  choices: choiceListSchema,
  replacement_rules: replacementRulesSchema,
  category: featCategorySchema,
  is_repeatable: z.boolean().default(false),
  kind: z.literal("feat"),
  minimum_level: characterLevelSchema,
  prerequisite: i18nStringSchema,
});

export type Feat = z.infer<typeof featSchema>;

//------------------------------------------------------------------------------
// Default Feat
//------------------------------------------------------------------------------

export const defaultFeat: Feat = {
  ...defaultResource,
  benefits: [],
  choices: [],
  replacement_rules: [],
  category: "general",
  is_repeatable: false,
  kind: "feat",
  minimum_level: 0,
  prerequisite: {},
};

//------------------------------------------------------------------------------
// Feat Translation Fields
//------------------------------------------------------------------------------

export const featTranslationFields: TranslationFields<Feat>[] = [
  ...resourceTranslationFields,
  "prerequisite",
];
