import z from "zod";
import { translate } from "~/i18n/i18n-string";
import {
  localizeResource,
  localizedResourceSchema,
  useResourceLocalizationContext,
  type ResourceLocalizationContext,
} from "../localized-resource";
import { creatureConditionSchema, type CreatureCondition } from "./creature-condition";

//------------------------------------------------------------------------------
// Localized Creature Condition
//------------------------------------------------------------------------------

export const localizedCreatureConditionSchema = localizedResourceSchema(
  creatureConditionSchema,
  z.literal("creature_condition"),
);

export type LocalizedCreatureCondition = z.infer<typeof localizedCreatureConditionSchema>;

//------------------------------------------------------------------------------
// Use Creature Condition Localization Context
//------------------------------------------------------------------------------

export function useCreatureConditionLocalizationContext(): ResourceLocalizationContext {
  return useResourceLocalizationContext(i18nContext);
}

//------------------------------------------------------------------------------
// Localize Creature Condition
//------------------------------------------------------------------------------

export function localizeCreatureCondition(
  condition: CreatureCondition,
  context: ResourceLocalizationContext,
): LocalizedCreatureCondition {
  return {
    ...localizeResource(condition, context),
    description: translate(condition.description, context.lang),
    descriptor: context.t("creature_condition"),
  };
}

const i18nContext = {
  creature_condition: { en: "Condition", it: "Condizione" },
};
