import z from "zod";
import { defaultResource, resourceSchema } from "../resource";

//------------------------------------------------------------------------------
// DeityDomain
//------------------------------------------------------------------------------

export const deityDomainSchema = resourceSchema.extend({
  kind: z.literal("deity_domain"),
});

export type DeityDomain = z.infer<typeof deityDomainSchema>;

//------------------------------------------------------------------------------
// Default DeityDomain
//------------------------------------------------------------------------------

export const defaultDeityDomain: DeityDomain = {
  ...defaultResource,
  kind: "deity_domain",
};
