import type { Deity } from "~/models/resources/deities/deity";
import type { LocalizedDeity } from "~/models/resources/deities/localized-deity";
import PokerCard from "~/ui/poker-card";
import { ResourcePokerCard, type ResourcePokerCardProps } from "../../resource-poker-card";

//------------------------------------------------------------------------------
// Deity Card
//------------------------------------------------------------------------------

export type DeityCardProps = ResourcePokerCardProps<Deity, LocalizedDeity>;

export function DeityCard({
  linkResources = true,
  localizedResource,
  palette,
  ...props
}: DeityCardProps) {
  const { domain } = localizedResource;
  const domainResource = domain.resource;
  const domainField =
    linkResources && domainResource
      ? {
          label: domain.label,
          value: (
            <PokerCard.Link id={domainResource.id} kind={domainResource.kind} palette={palette}>
              {domainResource.name}
            </PokerCard.Link>
          ),
        }
      : domain;

  return (
    <ResourcePokerCard
      beforeDetails={
        <PokerCard.LabeledValues
          fields={[localizedResource.alignment, domainField]}
          palette={palette}
        />
      }
      linkResources={linkResources}
      localizedResource={localizedResource}
      palette={palette}
      {...props}
    />
  );
}

DeityCard.Placeholder = ResourcePokerCard.Placeholder;
DeityCard.h = ResourcePokerCard.h;
DeityCard.w = ResourcePokerCard.w;
