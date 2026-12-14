import type { LocalizedMount } from "~/models/resources/mounts/localized-mount";
import type { Mount } from "~/models/resources/mounts/mount";
import PokerCard from "~/ui/poker-card";
import { ResourcePokerCard, type ResourcePokerCardProps } from "../../resource-poker-card";

//------------------------------------------------------------------------------
// Mount Card Props
//------------------------------------------------------------------------------

export type MountCardProps = Omit<
  ResourcePokerCardProps<Mount, LocalizedMount>,
  "afterDetails" | "beforeDetails" | "firstPageInfo"
>;

//------------------------------------------------------------------------------
// Mount Card
//------------------------------------------------------------------------------

export function MountCard({
  linkResources = true,
  localizedResource,
  palette,
  ...props
}: MountCardProps) {
  const { cargo, cost, creature } = localizedResource;
  const target = creature.resource;
  const fields = [cost, cargo];
  const creatureField =
    target && linkResources
      ? {
          label: creature.label,
          value: (
            <PokerCard.Link id={target.id} kind={target.kind} palette={palette}>
              {target.name}
            </PokerCard.Link>
          ),
        }
      : creature;

  return (
    <ResourcePokerCard
      beforeDetails={
        <PokerCard.LabeledValues
          fields={creature.value ? [...fields, creatureField] : fields}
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

MountCard.Placeholder = ResourcePokerCard.Placeholder;
MountCard.h = ResourcePokerCard.h;
MountCard.w = ResourcePokerCard.w;
