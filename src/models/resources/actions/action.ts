import z from "zod";
import { defaultResource, resourceSchema } from "../resource";

//------------------------------------------------------------------------------
// Action
//------------------------------------------------------------------------------

export const actionSchema = resourceSchema.extend({
  kind: z.literal("action"),
});

export type Action = z.infer<typeof actionSchema>;

//------------------------------------------------------------------------------
// Default Action
//------------------------------------------------------------------------------

export const defaultAction: Action = {
  ...defaultResource,
  kind: "action",
};
