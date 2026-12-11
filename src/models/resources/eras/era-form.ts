import z from "zod";
import { createForm } from "~/utils/form";
import {
  createResourceFormDataPatch,
  resourceFormDataSchema,
  resourceFormDataToResource,
} from "../resource-form";
import type { Era } from "./era";

//------------------------------------------------------------------------------
// Era Form Data
//------------------------------------------------------------------------------

export const eraFormDataSchema = resourceFormDataSchema.extend({
  number: z.number().int().default(1),
});

export type EraFormData = z.infer<typeof eraFormDataSchema>;

//------------------------------------------------------------------------------
// Era Form Data To Resource
//------------------------------------------------------------------------------

export function eraFormDataToResource(data: Partial<EraFormData>, lang: string): Partial<Era> {
  return createResourceFormDataPatch({
    ...resourceFormDataToResource(data, lang),
    number: data.number,
  });
}

//------------------------------------------------------------------------------
// Era Form
//------------------------------------------------------------------------------

export const eraForm = createForm("era", eraFormDataSchema.parse);
