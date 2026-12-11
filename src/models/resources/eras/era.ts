import z from "zod";
import { defaultResource, resourceSchema } from "../resource";

//------------------------------------------------------------------------------
// Era
//------------------------------------------------------------------------------

export const eraSchema = resourceSchema.extend({
  kind: z.literal("era"),
  number: z.number().int().default(1),
});

export type Era = z.infer<typeof eraSchema>;

//------------------------------------------------------------------------------
// Default Era
//------------------------------------------------------------------------------

export const defaultEra: Era = {
  ...defaultResource,
  kind: "era",
  number: 1,
};
