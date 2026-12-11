import z from "zod";
import { createForm } from "~/utils/form";
import {
  createResourceFormDataPatch,
  resourceFormDataSchema,
  resourceFormDataToResource,
} from "../resource-form";
import type { Action } from "./action";

//------------------------------------------------------------------------------
// Action Form Data
//------------------------------------------------------------------------------

export const actionFormDataSchema = resourceFormDataSchema.extend({});

export type ActionFormData = z.infer<typeof actionFormDataSchema>;

//------------------------------------------------------------------------------
// Action Form Data To Resource
//------------------------------------------------------------------------------

export function actionFormDataToResource(
  data: Partial<ActionFormData>,
  lang: string,
): Partial<Action> {
  return createResourceFormDataPatch({
    ...resourceFormDataToResource(data, lang),
  });
}

//------------------------------------------------------------------------------
// Action Form
//------------------------------------------------------------------------------

export const actionForm = createForm("action", actionFormDataSchema.parse);
