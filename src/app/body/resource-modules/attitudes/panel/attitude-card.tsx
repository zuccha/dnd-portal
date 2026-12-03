import type { Attitude } from "~/models/resources/attitudes/attitude";
import type { LocalizedAttitude } from "~/models/resources/attitudes/localized-attitude";
import { ResourcePokerCard, type ResourcePokerCardProps } from "../../resource-poker-card";

//------------------------------------------------------------------------------
// Attitudes Card Props
//------------------------------------------------------------------------------

export type AttitudeCardProps = ResourcePokerCardProps<Attitude, LocalizedAttitude>;

//------------------------------------------------------------------------------
// Attitudes Card
//------------------------------------------------------------------------------

export function AttitudeCard(props: AttitudeCardProps) {
  return <ResourcePokerCard {...props} />;
}

AttitudeCard.Placeholder = ResourcePokerCard.Placeholder;
AttitudeCard.h = ResourcePokerCard.h;
AttitudeCard.w = ResourcePokerCard.w;
