import z from "zod";
import { createForm } from "~/utils/form";
import {
  createResourceFormDataI18nValue,
  createResourceFormDataPatch,
  resourceFormDataSchema,
  resourceFormDataToResource,
} from "../resource-form";
import type { Hazard } from "./hazard";

//------------------------------------------------------------------------------
// Hazard Form Data
//------------------------------------------------------------------------------

export const hazardFormDataSchema = resourceFormDataSchema.extend({
  description: z.string().default(""),
});

export type HazardFormData = z.infer<typeof hazardFormDataSchema>;

//------------------------------------------------------------------------------
// Hazard Form Data To Resource
//------------------------------------------------------------------------------

export function hazardFormDataToResource(
  data: Partial<HazardFormData>,
  lang: string,
): Partial<Hazard> {
  return createResourceFormDataPatch({
    ...resourceFormDataToResource(data, lang),
    description: createResourceFormDataI18nValue(data.description, lang),
  });
}

//------------------------------------------------------------------------------
// Hazard Form
//------------------------------------------------------------------------------

export const hazardForm = createForm("hazard", hazardFormDataSchema.parse);
