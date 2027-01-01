import z from "zod";
import {
  benefitListSchema,
  choiceListSchema,
  counterListSchema,
} from "../../character-sheets/benefit";
import { replacementRulesSchema } from "../../character-sheets/choices/schema";
import { creatureSizeSchema } from "../../types/creature-size";
import { creatureTypeSchema } from "../../types/creature-type";
import {
  type TranslationFields,
  defaultResource,
  resourceSchema,
  resourceTranslationFields,
} from "../resource";

//------------------------------------------------------------------------------
// Species
//------------------------------------------------------------------------------

export const speciesSchema = resourceSchema.extend({
  benefits: benefitListSchema,
  choices: choiceListSchema,
  counters: counterListSchema,
  replacement_rules: replacementRulesSchema,
  kind: z.literal("species"),
  sizes: z.array(creatureSizeSchema).min(1),
  speed: z.number(),
  type: creatureTypeSchema,
});

export type Species = z.infer<typeof speciesSchema>;

//------------------------------------------------------------------------------
// Default Species
//------------------------------------------------------------------------------

export const defaultSpecies: Species = {
  ...defaultResource,
  benefits: [],
  choices: [],
  counters: [],
  replacement_rules: [],
  kind: "species",
  sizes: ["medium"],
  speed: 900,
  type: "humanoid",
};

//------------------------------------------------------------------------------
// Species Translation Fields
//------------------------------------------------------------------------------

export const speciesTranslationFields: TranslationFields<Species>[] = [
  ...resourceTranslationFields,
];
