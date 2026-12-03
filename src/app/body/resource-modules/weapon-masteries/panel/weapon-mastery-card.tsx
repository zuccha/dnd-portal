import type { LocalizedWeaponMastery } from "~/models/resources/weapon-masteries/localized-weapon-mastery";
import type { WeaponMastery } from "~/models/resources/weapon-masteries/weapon-mastery";
import { ResourcePokerCard, type ResourcePokerCardProps } from "../../resource-poker-card";

//------------------------------------------------------------------------------
// Weapon Mastery Card Props
//------------------------------------------------------------------------------

export type WeaponMasteryCardProps = ResourcePokerCardProps<WeaponMastery, LocalizedWeaponMastery>;

//------------------------------------------------------------------------------
// Weapon Mastery Card
//------------------------------------------------------------------------------

export function WeaponMasteryCard(props: WeaponMasteryCardProps) {
  return <ResourcePokerCard {...props} />;
}

WeaponMasteryCard.Placeholder = ResourcePokerCard.Placeholder;
WeaponMasteryCard.h = ResourcePokerCard.h;
WeaponMasteryCard.w = ResourcePokerCard.w;
