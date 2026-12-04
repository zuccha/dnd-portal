import z from "zod";
import { i18nStringSchema } from "~/i18n/i18n-string";
import { defaultResource, resourceSchema } from "../resource";

//------------------------------------------------------------------------------
// Era
//------------------------------------------------------------------------------

export const eraSchema = resourceSchema.extend({
  description: i18nStringSchema,
  kind: z.literal("era"),
  number: z.number().int().default(1),
});

export type Era = z.infer<typeof eraSchema>;

//------------------------------------------------------------------------------
// Default Era
//------------------------------------------------------------------------------

export const defaultEra: Era = {
  ...defaultResource,
  description: {},
  kind: "era",
  number: 1,
};
