import z from "zod";
import { defaultResource, resourceSchema } from "../resource";

//------------------------------------------------------------------------------
// Feature
//------------------------------------------------------------------------------

export const featureSchema = resourceSchema.extend({
  kind: z.literal("feature"),
});

export type Feature = z.infer<typeof featureSchema>;

//------------------------------------------------------------------------------
// Default Feature
//------------------------------------------------------------------------------

export const defaultFeature: Feature = {
  ...defaultResource,
  kind: "feature",
};
