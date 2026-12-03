import z from "zod";
import { i18nStringSchema } from "~/i18n/i18n-string";
import { defaultResource, resourceSchema } from "../resource";

//------------------------------------------------------------------------------
// Action
//------------------------------------------------------------------------------

export const actionSchema = resourceSchema.extend({
  description: i18nStringSchema,
  kind: z.literal("action"),
});

export type Action = z.infer<typeof actionSchema>;

//------------------------------------------------------------------------------
// Default Action
//------------------------------------------------------------------------------

export const defaultAction: Action = {
  ...defaultResource,
  description: {},
  kind: "action",
};
