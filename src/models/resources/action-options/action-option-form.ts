import z from "zod";
import { createForm } from "~/utils/form";
import {
  createResourceFormDataPatch,
  resourceFormDataSchema,
  resourceFormDataToResource,
} from "../resource-form";
import type { ActionOption } from "./action-option";

//------------------------------------------------------------------------------
// Action Option Form Data
//------------------------------------------------------------------------------

export const actionOptionFormDataSchema = resourceFormDataSchema.extend({
  action_id: z.uuid().nullable().default(null),
});

export type ActionOptionFormData = z.infer<typeof actionOptionFormDataSchema>;

//------------------------------------------------------------------------------
// Action Option Form Data To Resource
//------------------------------------------------------------------------------

export function actionOptionFormDataToResource(
  data: Partial<ActionOptionFormData>,
  lang: string,
): Partial<ActionOption> {
  return createResourceFormDataPatch({
    ...resourceFormDataToResource(data, lang),
    action_id: data.action_id,
  });
}

//------------------------------------------------------------------------------
// Action Option Form
//------------------------------------------------------------------------------

export const actionOptionForm = createForm("action_option", actionOptionFormDataSchema.parse);
