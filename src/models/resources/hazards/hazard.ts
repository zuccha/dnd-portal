import z from "zod";
import { i18nStringSchema } from "~/i18n/i18n-string";
import { defaultResource, resourceSchema } from "../resource";

//------------------------------------------------------------------------------
// Hazard
//------------------------------------------------------------------------------

export const hazardSchema = resourceSchema.extend({
  description: i18nStringSchema,
  kind: z.literal("hazard"),
});

export type Hazard = z.infer<typeof hazardSchema>;

//------------------------------------------------------------------------------
// Default Hazard
//------------------------------------------------------------------------------

export const defaultHazard: Hazard = {
  ...defaultResource,
  description: {},
  kind: "hazard",
};
