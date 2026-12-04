import z from "zod";
import {
  type ResourceLocalizationContext,
  localizeResource,
  localizeResourceText,
  localizedFieldSchema,
  localizedResourceSchema,
  useResourceLocalizationContext,
} from "../localized-resource";
import { eraSchema, type Era } from "./era";

//------------------------------------------------------------------------------
// Localized Era
//------------------------------------------------------------------------------

export const localizedEraSchema = localizedResourceSchema(eraSchema, z.literal("era")).extend({
  number: localizedFieldSchema,
});

export type LocalizedEra = z.infer<typeof localizedEraSchema>;

//------------------------------------------------------------------------------
// Use Era Localization Context
//------------------------------------------------------------------------------

export function useEraLocalizationContext(): ResourceLocalizationContext {
  return useResourceLocalizationContext(i18nContext);
}

//------------------------------------------------------------------------------
// Localize Era
//------------------------------------------------------------------------------

export function localizeEra(era: Era, context: ResourceLocalizationContext): LocalizedEra {
  return {
    ...localizeResource(era, context),
    description: localizeResourceText(era.description, context),
    descriptor: context.t("era"),

    number: {
      label: context.t("number"),
      value: String(era.number),
    },
  };
}

//------------------------------------------------------------------------------
// I18n Context
//------------------------------------------------------------------------------

const i18nContext = {
  era: { en: "Era", it: "Epoca" },
  number: { en: "Number", it: "Numero" },
};
