import z from "zod";
import {
  localizeResource,
  localizedResourceSchema,
  useResourceLocalizationContext,
  type ResourceLocalizationContext,
  localizeResourceText,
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
    description: localizeResourceText(attitude.description, context),
    descriptor: context.t("attitude"),
  };
}

const i18nContext = {
  attitude: { en: "Attitude", it: "Atteggiamento" },
};
