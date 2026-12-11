import z from "zod";
import { createForm } from "~/utils/form";
import {
  createResourceFormDataPatch,
  resourceFormDataSchema,
  resourceFormDataToResource,
} from "../resource-form";
import type { Attitude } from "./attitude";

//------------------------------------------------------------------------------
// Attitude Form Data
//------------------------------------------------------------------------------

export const attitudeFormDataSchema = resourceFormDataSchema.extend({});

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
  });
}

//------------------------------------------------------------------------------
// Attitude Form
//------------------------------------------------------------------------------

export const attitudeForm = createForm("attitude", attitudeFormDataSchema.parse);
