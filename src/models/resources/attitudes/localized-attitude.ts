import z from "zod";
import { translate } from "~/i18n/i18n-string";
import {
  localizeResource,
  localizedResourceSchema,
  useResourceLocalizationContext,
  type ResourceLocalizationContext,
} from "../localized-resource";
import { attitudeSchema, type Attitude } from "./attitude";

//------------------------------------------------------------------------------
// Localized Attitude
//------------------------------------------------------------------------------

export const localizedAttitudeSchema = localizedResourceSchema(
  attitudeSchema,
  z.literal("attitude"),
);

export type LocalizedAttitude = z.infer<typeof localizedAttitudeSchema>;

//------------------------------------------------------------------------------
// Use Attitude Localization Context
//------------------------------------------------------------------------------

export function useAttitudeLocalizationContext(): ResourceLocalizationContext {
  return useResourceLocalizationContext(i18nContext);
}

//------------------------------------------------------------------------------
// Localize Attitude
//------------------------------------------------------------------------------

export function localizeAttitude(
  attitude: Attitude,
  context: ResourceLocalizationContext,
): LocalizedAttitude {
  return {
    ...localizeResource(attitude, context),
    description: translate(attitude.description, context.lang),
    descriptor: context.t("attitude"),
  };
}

const i18nContext = {
  attitude: { en: "Attitude", it: "Atteggiamento" },
};
