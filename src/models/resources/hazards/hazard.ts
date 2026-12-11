import z from "zod";
import { defaultResource, resourceSchema } from "../resource";

//------------------------------------------------------------------------------
// Hazard
//------------------------------------------------------------------------------

export const hazardSchema = resourceSchema.extend({
  kind: z.literal("hazard"),
});

export type Hazard = z.infer<typeof hazardSchema>;

//------------------------------------------------------------------------------
// Default Hazard
//------------------------------------------------------------------------------

export const defaultHazard: Hazard = {
  ...defaultResource,
  kind: "hazard",
};
