import z from "zod";
import { defaultResource, resourceSchema } from "../resource";

//------------------------------------------------------------------------------
// Action Option
//------------------------------------------------------------------------------

export const actionOptionSchema = resourceSchema.extend({
  action_id: z.uuid().nullable().default(null),
  kind: z.literal("action_option"),
});

export type ActionOption = z.infer<typeof actionOptionSchema>;

//------------------------------------------------------------------------------
// Default Action Option
//------------------------------------------------------------------------------

export const defaultActionOption: ActionOption = {
  ...defaultResource,
  action_id: null,
  kind: "action_option",
};
