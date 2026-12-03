import z from "zod";
import { i18nStringSchema } from "~/i18n/i18n-string";
import { defaultResource, resourceSchema } from "../resource";

//------------------------------------------------------------------------------
// Action Option
//------------------------------------------------------------------------------

export const actionOptionSchema = resourceSchema.extend({
  action_id: z.uuid().nullable().default(null),
  description: i18nStringSchema,
  kind: z.literal("action_option"),
});

export type ActionOption = z.infer<typeof actionOptionSchema>;

//------------------------------------------------------------------------------
// Default Action Option
//------------------------------------------------------------------------------

export const defaultActionOption: ActionOption = {
  ...defaultResource,
  action_id: null,
  description: {},
  kind: "action_option",
};
