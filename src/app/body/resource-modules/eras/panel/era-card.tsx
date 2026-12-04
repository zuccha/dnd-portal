import type { Era } from "~/models/resources/eras/era";
import type { LocalizedEra } from "~/models/resources/eras/localized-era";
import PokerCard from "~/ui/poker-card";
import { ResourcePokerCard, type ResourcePokerCardProps } from "../../resource-poker-card";

//------------------------------------------------------------------------------
// Era Card Props
//------------------------------------------------------------------------------

export type EraCardProps = ResourcePokerCardProps<Era, LocalizedEra>;

//------------------------------------------------------------------------------
// Era Card
//------------------------------------------------------------------------------

export function EraCard({ localizedResource, palette, ...props }: EraCardProps) {
  return (
    <ResourcePokerCard
      beforeDetails={
        <PokerCard.LabeledValues fields={[localizedResource.number]} palette={palette} />
      }
      localizedResource={localizedResource}
      palette={palette}
      {...props}
    />
  );
}

EraCard.Placeholder = ResourcePokerCard.Placeholder;
EraCard.h = ResourcePokerCard.h;
EraCard.w = ResourcePokerCard.w;
