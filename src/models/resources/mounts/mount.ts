import z from "zod";
import { defaultResource, resourceSchema } from "../resource";

//------------------------------------------------------------------------------
// Mount
//------------------------------------------------------------------------------

export const mountSchema = resourceSchema.extend({
  cargo: z.number().int().nonnegative(),
  cost: z.number().int().nonnegative(),
  creature_id: z.uuid().nullable().default(null),
  kind: z.literal("mount"),
});

export type Mount = z.infer<typeof mountSchema>;

//------------------------------------------------------------------------------
// Default Mount
//------------------------------------------------------------------------------

export const defaultMount: Mount = {
  ...defaultResource,
  cargo: 0,
  cost: 0,
  creature_id: null,
  kind: "mount",
};
