import z from "zod";
import { createForm } from "~/utils/form";
import {
  createResourceFormDataI18nValue,
  createResourceFormDataPatch,
  resourceFormDataSchema,
  resourceFormDataToResource,
} from "../resource-form";
import type { Attitude } from "./attitude";

//------------------------------------------------------------------------------
// Attitude Form Data
//------------------------------------------------------------------------------

export const attitudeFormDataSchema = resourceFormDataSchema.extend({
  description: z.string().default(""),
});

export type AttitudeFormData = z.infer<typeof attitudeFormDataSchema>;

//------------------------------------------------------------------------------
// Attitude Form Data To Resource
//------------------------------------------------------------------------------

export function attitudeFormDataToResource(
  data: Partial<AttitudeFormData>,
  lang: string,
): Partial<Attitude> {
  return createResourceFormDataPatch({
    ...resourceFormDataToResource(data, lang),
    description: createResourceFormDataI18nValue(data.description, lang),
  });
}

//------------------------------------------------------------------------------
// Attitude Form
//------------------------------------------------------------------------------

export const attitudeForm = createForm("attitude", attitudeFormDataSchema.parse);
