import z from "zod";
import { i18nStringSchema } from "~/i18n/i18n-string";
import { defaultResource, resourceSchema } from "../resource";

//------------------------------------------------------------------------------
// DeityDomain
//------------------------------------------------------------------------------

export const deityDomainSchema = resourceSchema.extend({
  description: i18nStringSchema,
  kind: z.literal("deity_domain"),
});

export type DeityDomain = z.infer<typeof deityDomainSchema>;

//------------------------------------------------------------------------------
// Default DeityDomain
//------------------------------------------------------------------------------

export const defaultDeityDomain: DeityDomain = {
  ...defaultResource,
  description: {},
  kind: "deity_domain",
};
