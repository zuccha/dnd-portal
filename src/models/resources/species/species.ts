import z from "zod";
import { benefitListSchema, choiceListSchema } from "../../character-sheets/benefit";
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
