import z from "zod";
import { translate } from "~/i18n/i18n-string";
import {
  localizeResource,
  localizedResourceSchema,
  useResourceLocalizationContext,
  type ResourceLocalizationContext,
} from "../localized-resource";
import { actionSchema, type Action } from "./action";

//------------------------------------------------------------------------------
// Localized Action
//------------------------------------------------------------------------------

export const localizedActionSchema = localizedResourceSchema(actionSchema, z.literal("action"));

export type LocalizedAction = z.infer<typeof localizedActionSchema>;

//------------------------------------------------------------------------------
// Use Action Localization Context
//------------------------------------------------------------------------------

export function useActionLocalizationContext(): ResourceLocalizationContext {
  return useResourceLocalizationContext(i18nContext);
}

//------------------------------------------------------------------------------
// Localize Action
//------------------------------------------------------------------------------

export function localizeAction(
  action: Action,
  context: ResourceLocalizationContext,
): LocalizedAction {
  return {
    ...localizeResource(action, context),
    description: translate(action.description, context.lang),
    descriptor: context.t("action"),
  };
}

const i18nContext = {
  action: { en: "Action", it: "Azione" },
};
