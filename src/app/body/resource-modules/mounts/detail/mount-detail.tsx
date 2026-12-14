import { SimpleGrid } from "@chakra-ui/react";
import type { LocalizedMount } from "~/models/resources/mounts/localized-mount";
import { resourceDetailRoute } from "~/navigation/routes";
import RouterLink from "~/ui/router-link";
import ResourceDetail, { type ResourceDetailAction } from "../../resource-detail";
import ResourceDetailField from "../../resource-detail-field";

//------------------------------------------------------------------------------
// Mount Detail Props
//------------------------------------------------------------------------------

type MountDetailProps = {
  actions?: ResourceDetailAction[];
  resource: LocalizedMount | undefined;
};

//------------------------------------------------------------------------------
// Mount Detail
//------------------------------------------------------------------------------

export default function MountDetail({ actions, resource }: MountDetailProps) {
  const creature = resource?.creature.resource;

  return (
    <ResourceDetail actions={actions} resource={resource}>
      {resource && (
        <SimpleGrid columns={{ base: 1, sm: 3 }} columnGap={6} rowGap={2}>
          <ResourceDetailField label={resource.cost.label}>
            {resource.cost.value}
          </ResourceDetailField>
          <ResourceDetailField label={resource.cargo.label}>
            {resource.cargo.value}
          </ResourceDetailField>
          {creature && (
            <ResourceDetailField label={resource.creature.label}>
              <RouterLink to={resourceDetailRoute(creature.kind, creature.id)}>
                {creature.name}
              </RouterLink>
            </ResourceDetailField>
          )}
        </SimpleGrid>
      )}
    </ResourceDetail>
  );
}
