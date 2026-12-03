import z from "zod";
import { i18nStringSchema } from "~/i18n/i18n-string";
import { defaultResource, resourceSchema } from "../resource";

//------------------------------------------------------------------------------
// Creature Condition
//------------------------------------------------------------------------------

export const creatureConditionSchema = resourceSchema.extend({
  description: i18nStringSchema,
  kind: z.literal("creature_condition"),
});

export type CreatureCondition = z.infer<typeof creatureConditionSchema>;

//------------------------------------------------------------------------------
// Default Creature Condition
//------------------------------------------------------------------------------

export const defaultCreatureCondition: CreatureCondition = {
  ...defaultResource,
  description: {},
  kind: "creature_condition",
};
