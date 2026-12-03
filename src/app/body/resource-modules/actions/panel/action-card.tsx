import type { Action } from "~/models/resources/actions/action";
import type { LocalizedAction } from "~/models/resources/actions/localized-action";
import { ResourcePokerCard, type ResourcePokerCardProps } from "../../resource-poker-card";

//------------------------------------------------------------------------------
// Actions Card Props
//------------------------------------------------------------------------------

export type ActionCardProps = ResourcePokerCardProps<Action, LocalizedAction>;

//------------------------------------------------------------------------------
// Actions Card
//------------------------------------------------------------------------------

export function ActionCard(props: ActionCardProps) {
  return <ResourcePokerCard {...props} />;
}

ActionCard.Placeholder = ResourcePokerCard.Placeholder;
ActionCard.h = ResourcePokerCard.h;
ActionCard.w = ResourcePokerCard.w;
