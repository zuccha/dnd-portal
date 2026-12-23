import z from "zod";
import { defaultResource, resourceSchema } from "../resource";

//------------------------------------------------------------------------------
// Creature Condition
//------------------------------------------------------------------------------

export const creatureConditionSchema = resourceSchema.extend({
  kind: z.literal("creature_condition"),
  max_level: z.number().int().positive().default(1),
});

export type CreatureCondition = z.infer<typeof creatureConditionSchema>;

//------------------------------------------------------------------------------
// Default Creature Condition
//------------------------------------------------------------------------------

export const defaultCreatureCondition: CreatureCondition = {
  ...defaultResource,
  kind: "creature_condition",
  max_level: 1,
};
