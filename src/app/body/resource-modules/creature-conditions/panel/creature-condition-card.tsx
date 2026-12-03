import type { CreatureCondition } from "~/models/resources/creature-conditions/creature-condition";
import type { LocalizedCreatureCondition } from "~/models/resources/creature-conditions/localized-creature-condition";
import { ResourcePokerCard, type ResourcePokerCardProps } from "../../resource-poker-card";

//------------------------------------------------------------------------------
// Creature Condition Card Props
//------------------------------------------------------------------------------

export type CreatureConditionCardProps = ResourcePokerCardProps<
  CreatureCondition,
  LocalizedCreatureCondition
>;

//------------------------------------------------------------------------------
// Creature Condition Card
//------------------------------------------------------------------------------

export function CreatureConditionCard(props: CreatureConditionCardProps) {
  return <ResourcePokerCard {...props} />;
}

CreatureConditionCard.Placeholder = ResourcePokerCard.Placeholder;
CreatureConditionCard.h = ResourcePokerCard.h;
CreatureConditionCard.w = ResourcePokerCard.w;
