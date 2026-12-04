import type { Hazard } from "~/models/resources/hazards/hazard";
import type { LocalizedHazard } from "~/models/resources/hazards/localized-hazard";
import { ResourcePokerCard, type ResourcePokerCardProps } from "../../resource-poker-card";

//------------------------------------------------------------------------------
// Hazards Card Props
//------------------------------------------------------------------------------

export type HazardCardProps = ResourcePokerCardProps<Hazard, LocalizedHazard>;

//------------------------------------------------------------------------------
// Hazards Card
//------------------------------------------------------------------------------

export function HazardCard(props: HazardCardProps) {
  return <ResourcePokerCard {...props} />;
}

HazardCard.Placeholder = ResourcePokerCard.Placeholder;
HazardCard.h = ResourcePokerCard.h;
HazardCard.w = ResourcePokerCard.w;
