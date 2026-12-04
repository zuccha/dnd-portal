import type { DeityDomain } from "~/models/resources/deity-domains/deity-domain";
import type { LocalizedDeityDomain } from "~/models/resources/deity-domains/localized-deity-domain";
import { ResourcePokerCard, type ResourcePokerCardProps } from "../../resource-poker-card";

//------------------------------------------------------------------------------
// Deity Domains Card Props
//------------------------------------------------------------------------------

export type DeityDomainCardProps = ResourcePokerCardProps<DeityDomain, LocalizedDeityDomain>;

//------------------------------------------------------------------------------
// Deity Domains Card
//------------------------------------------------------------------------------

export function DeityDomainCard(props: DeityDomainCardProps) {
  return <ResourcePokerCard {...props} />;
}

DeityDomainCard.Placeholder = ResourcePokerCard.Placeholder;
DeityDomainCard.h = ResourcePokerCard.h;
DeityDomainCard.w = ResourcePokerCard.w;
