import z from "zod";
import { createForm } from "~/utils/form";
import {
  createResourceFormDataI18nValue,
  createResourceFormDataPatch,
  resourceFormDataSchema,
  resourceFormDataToResource,
} from "../resource-form";
import type { Era } from "./era";

//------------------------------------------------------------------------------
// Era Form Data
//------------------------------------------------------------------------------

export const eraFormDataSchema = resourceFormDataSchema.extend({
  description: z.string().default(""),
  number: z.number().int().default(1),
});

export type EraFormData = z.infer<typeof eraFormDataSchema>;

//------------------------------------------------------------------------------
// Era Form Data To Resource
//------------------------------------------------------------------------------

export function eraFormDataToResource(data: Partial<EraFormData>, lang: string): Partial<Era> {
  return createResourceFormDataPatch({
    ...resourceFormDataToResource(data, lang),
    description: createResourceFormDataI18nValue(data.description, lang),
    number: data.number,
  });
}

//------------------------------------------------------------------------------
// Era Form
//------------------------------------------------------------------------------

export const eraForm = createForm("era", eraFormDataSchema.parse);
