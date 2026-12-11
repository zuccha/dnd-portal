import z from "zod";
import { defaultResource, resourceSchema } from "../resource";

//------------------------------------------------------------------------------
// Creature Condition
//------------------------------------------------------------------------------

export const creatureConditionSchema = resourceSchema.extend({
  kind: z.literal("creature_condition"),
});

export type CreatureCondition = z.infer<typeof creatureConditionSchema>;

//------------------------------------------------------------------------------
// Default Creature Condition
//------------------------------------------------------------------------------

export const defaultCreatureCondition: CreatureCondition = {
  ...defaultResource,
  kind: "creature_condition",
};
