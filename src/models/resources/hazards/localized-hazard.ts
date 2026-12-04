import z from "zod";
import {
  localizeResource,
  localizedResourceSchema,
  useResourceLocalizationContext,
  type ResourceLocalizationContext,
  localizeResourceText,
} from "../localized-resource";
import { hazardSchema, type Hazard } from "./hazard";

//------------------------------------------------------------------------------
// Localized Hazard
//------------------------------------------------------------------------------

export const localizedHazardSchema = localizedResourceSchema(hazardSchema, z.literal("hazard"));

export type LocalizedHazard = z.infer<typeof localizedHazardSchema>;

//------------------------------------------------------------------------------
// Use Hazard Localization Context
//------------------------------------------------------------------------------

export function useHazardLocalizationContext(): ResourceLocalizationContext {
  return useResourceLocalizationContext(i18nContext);
}

//------------------------------------------------------------------------------
// Localize Hazard
//------------------------------------------------------------------------------

export function localizeHazard(
  hazard: Hazard,
  context: ResourceLocalizationContext,
): LocalizedHazard {
  return {
    ...localizeResource(hazard, context),
    description: localizeResourceText(hazard.description, context),
    descriptor: context.t("hazard"),
  };
}

//------------------------------------------------------------------------------
// I18n Context
//------------------------------------------------------------------------------

const i18nContext = {
  hazard: { en: "Hazard", it: "Pericolo" },
};
