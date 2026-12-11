import z from "zod";
import { createForm } from "~/utils/form";
import {
  createResourceFormDataPatch,
  resourceFormDataSchema,
  resourceFormDataToResource,
} from "../resource-form";
import type { DeityDomain } from "./deity-domain";

//------------------------------------------------------------------------------
// DeityDomain Form Data
//------------------------------------------------------------------------------

export const deityDomainFormDataSchema = resourceFormDataSchema.extend({});

export type DeityDomainFormData = z.infer<typeof deityDomainFormDataSchema>;

//------------------------------------------------------------------------------
// DeityDomain Form Data To Resource
//------------------------------------------------------------------------------

export function deityDomainFormDataToResource(
  data: Partial<DeityDomainFormData>,
  lang: string,
): Partial<DeityDomain> {
  return createResourceFormDataPatch({
    ...resourceFormDataToResource(data, lang),
  });
}

//------------------------------------------------------------------------------
// DeityDomain Form
//------------------------------------------------------------------------------

export const deityDomainForm = createForm("deity_domain", deityDomainFormDataSchema.parse);
