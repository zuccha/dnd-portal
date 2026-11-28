import { z } from "zod";
import { createTypeTranslationHooks } from "./_base";

//------------------------------------------------------------------------------
// Source Type
//------------------------------------------------------------------------------

export const sourceTypeSchema = z.enum([
  "core",
  "supplement",
  "setting",
  "adventure",
  "miscellaneous",
  "campaign",
]);

export const sourceTypes = sourceTypeSchema.options;

export type SourceType = z.infer<typeof sourceTypeSchema>;

//------------------------------------------------------------------------------
// Source Type Translation Hooks
//------------------------------------------------------------------------------

export const { useOptions: useSourceTypeOptions, useTranslate: useTranslateSourceType } =
  createTypeTranslationHooks(sourceTypes, {
    adventure: { en: "Adventure", it: "Avventura" },
    campaign: { en: "Campaign", it: "Campagna" },
    core: { en: "Core", it: "Core" },
    miscellaneous: { en: "Miscellaneous", it: "Varie" },
    setting: { en: "Setting", it: "Ambientazione" },
    supplement: { en: "Supplement", it: "Supplemento" },
  });
