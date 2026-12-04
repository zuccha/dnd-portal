import { useMemo } from "react";
import z from "zod";
import { translate } from "~/i18n/i18n-string";
import { nilUuid } from "~/utils/uuid";
import { actionStore } from "../actions/action-store";
import {
  localizeResource,
  localizedFieldSchema,
  localizedResourceLinkSchema,
  localizedResourceSchema,
  useResourceLocalizationContext,
  type ResourceLocalizationContext,
  localizeResourceText,
} from "../localized-resource";
import { resourceNameI18nContext } from "../resource";
import { actionOptionSchema, type ActionOption } from "./action-option";

//------------------------------------------------------------------------------
// Localized Action Option
//------------------------------------------------------------------------------

export const localizedActionOptionSchema = localizedResourceSchema(
  actionOptionSchema,
  z.literal("action_option"),
).extend({
  action: localizedFieldSchema.extend({
    resource: localizedResourceLinkSchema(z.literal("action")).nullable(),
  }),
});

export type LocalizedActionOption = z.infer<typeof localizedActionOptionSchema>;

//------------------------------------------------------------------------------
// Action Option Localization Context
//------------------------------------------------------------------------------

type ActionOptionLocalizationContext = ResourceLocalizationContext & {
  action: ReturnType<typeof actionStore.useResource>;
};

const useAction = actionStore.useResource;

//------------------------------------------------------------------------------
// Use Action Option Localization Context
//------------------------------------------------------------------------------

export function useActionOptionLocalizationContext(
  option: ActionOption,
): ActionOptionLocalizationContext {
  const context = useResourceLocalizationContext(i18nContext);
  const action = useAction(option.action_id ?? nilUuid);
  return useMemo(() => ({ ...context, action }), [action, context]);
}

//------------------------------------------------------------------------------
// Localize Action Option
//------------------------------------------------------------------------------

export function localizeActionOption(
  actionOption: ActionOption,
  context: ActionOptionLocalizationContext,
): LocalizedActionOption {
  const action = context.action;
  const actionName = action
    ? translate(action.name, context.lang) || context.t("name.missing")
    : "";

  return {
    ...localizeResource(actionOption, context),
    description: localizeResourceText(actionOption.description, context),
    descriptor: actionName
      ? context.ti("action_option_with_action", actionName)
      : context.t("action_option"),

    action: {
      label: context.t("action"),
      resource: action ? { id: action.id, kind: action.kind, name: actionName } : null,
      value: actionName,
    },
  };
}

const i18nContext = {
  ...resourceNameI18nContext,
  action: { en: "Action", it: "Azione" },
  action_option: { en: "Action Option", it: "Opzione d'Azione" },
  action_option_with_action: { en: "<1> Option", it: "Opzione di <1>" },
};
