import z from "zod";
import { createForm } from "~/utils/form";
import {
  benefitListSchema,
  choiceListSchema,
  counterListSchema,
} from "../../character-sheets/benefit";
import { replacementRulesSchema } from "../../character-sheets/choices/schema";
import { creatureSizeSchema } from "../../types/creature-size";
import { creatureTypeSchema } from "../../types/creature-type";
import {
  createResourceFormDataPatch,
  resourceFormDataSchema,
  resourceFormDataToResource,
} from "../resource-form";
import type { ResourceFormOutput } from "../resource-form";
import type { Species } from "./species";

//------------------------------------------------------------------------------
// Species Form Data
//------------------------------------------------------------------------------

export const speciesFormDataSchema = resourceFormDataSchema.extend({
  benefits: benefitListSchema,
  choices: choiceListSchema,
  counters: counterListSchema,
  replacement_rules: replacementRulesSchema,
  sizes: z.array(creatureSizeSchema).min(1).default(["medium"]),
  speed: z.number().default(30),
  type: creatureTypeSchema.default("humanoid"),
});

export type SpeciesFormData = z.infer<typeof speciesFormDataSchema>;

//------------------------------------------------------------------------------
// Species Form Data To Resource
//------------------------------------------------------------------------------

export function speciesFormDataToResource(
  data: Partial<SpeciesFormData>,
  lang: string,
): ResourceFormOutput<Species> {
  const resource = createResourceFormDataPatch({
    ...resourceFormDataToResource(data, lang),
    benefits: data.benefits,
    choices: data.choices,
    counters: data.counters,
    replacement_rules: data.replacement_rules,
    sizes: data.sizes,
    speed: data.speed,
    type: data.type,
  });
  return { resource, relations: [] };
}

//------------------------------------------------------------------------------
// Species Form
//------------------------------------------------------------------------------

export const speciesForm = createForm("species", speciesFormDataSchema.parse);
