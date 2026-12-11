import z from "zod";
import { i18nStringSchema } from "~/i18n/i18n-string";
import {
  type TranslationFields,
  defaultResource,
  resourceSchema,
  resourceTranslationFields,
} from "../resource";

//------------------------------------------------------------------------------
// Feature
//------------------------------------------------------------------------------

export const featureSchema = resourceSchema.extend({
  display_name: i18nStringSchema,
  kind: z.literal("feature"),
});

export type Feature = z.infer<typeof featureSchema>;

//------------------------------------------------------------------------------
// Default Feature
//------------------------------------------------------------------------------

export const defaultFeature: Feature = {
  ...defaultResource,
  display_name: {},
  kind: "feature",
};

//------------------------------------------------------------------------------
// Feature Translation Fields
//------------------------------------------------------------------------------

export const featureTranslationFields: TranslationFields<Feature>[] = [
  ...resourceTranslationFields,
  "display_name",
];
