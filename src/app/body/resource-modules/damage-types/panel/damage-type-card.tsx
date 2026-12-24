import type { DamageType } from "~/models/resources/damage-types/damage-type";
import type { LocalizedDamageType } from "~/models/resources/damage-types/localized-damage-type";
import { ResourcePokerCard, type ResourcePokerCardProps } from "../../resource-poker-card";

//------------------------------------------------------------------------------
// Damage Type Card Props
//------------------------------------------------------------------------------

export type DamageTypeCardProps = ResourcePokerCardProps<DamageType, LocalizedDamageType>;

//------------------------------------------------------------------------------
// Damage Type Card
//------------------------------------------------------------------------------

export function DamageTypeCard(props: DamageTypeCardProps) {
  return <ResourcePokerCard {...props} />;
}

DamageTypeCard.Placeholder = ResourcePokerCard.Placeholder;
DamageTypeCard.h = ResourcePokerCard.h;
DamageTypeCard.w = ResourcePokerCard.w;
