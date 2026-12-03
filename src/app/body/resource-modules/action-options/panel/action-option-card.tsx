import type { ActionOption } from "~/models/resources/action-options/action-option";
import type { LocalizedActionOption } from "~/models/resources/action-options/localized-action-option";
import { ResourcePokerCard, type ResourcePokerCardProps } from "../../resource-poker-card";

//------------------------------------------------------------------------------
// Action Options Card Props
//------------------------------------------------------------------------------

export type ActionOptionCardProps = ResourcePokerCardProps<ActionOption, LocalizedActionOption>;

//------------------------------------------------------------------------------
// Action Options Card
//------------------------------------------------------------------------------

export function ActionOptionCard(props: ActionOptionCardProps) {
  return <ResourcePokerCard {...props} />;
}

ActionOptionCard.Placeholder = ResourcePokerCard.Placeholder;
ActionOptionCard.h = ResourcePokerCard.h;
ActionOptionCard.w = ResourcePokerCard.w;
