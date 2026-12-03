import z from "zod";
import { i18nStringSchema } from "~/i18n/i18n-string";
import { defaultResource, resourceSchema } from "../resource";

//------------------------------------------------------------------------------
// Attitude
//------------------------------------------------------------------------------

export const attitudeSchema = resourceSchema.extend({
  description: i18nStringSchema,
  kind: z.literal("attitude"),
});

export type Attitude = z.infer<typeof attitudeSchema>;

//------------------------------------------------------------------------------
// Default Attitude
//------------------------------------------------------------------------------

export const defaultAttitude: Attitude = {
  ...defaultResource,
  description: {},
  kind: "attitude",
};
