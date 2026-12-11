import z from "zod";
import { defaultResource, resourceSchema } from "../resource";

//------------------------------------------------------------------------------
// Attitude
//------------------------------------------------------------------------------

export const attitudeSchema = resourceSchema.extend({
  kind: z.literal("attitude"),
});

export type Attitude = z.infer<typeof attitudeSchema>;

//------------------------------------------------------------------------------
// Default Attitude
//------------------------------------------------------------------------------

export const defaultAttitude: Attitude = {
  ...defaultResource,
  kind: "attitude",
};
