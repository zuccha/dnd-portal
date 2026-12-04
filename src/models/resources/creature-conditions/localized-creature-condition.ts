import z from "zod";
import {
  localizeResource,
  localizedResourceSchema,
  useResourceLocalizationContext,
  type ResourceLocalizationContext,
  localizeResourceText,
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
    description: localizeResourceText(condition.description, context),
    descriptor: context.t("creature_condition"),
  };
}

const i18nContext = {
  creature_condition: { en: "Condition", it: "Condizione" },
};
