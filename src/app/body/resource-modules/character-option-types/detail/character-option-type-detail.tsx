import { SimpleGrid } from "@chakra-ui/react";
import { characterOptionTypeStore } from "~/models/resources/character-option-types/character-option-type-store";
import ResourceDetail, { type ResourceDetailAction } from "../../resource-detail";
import ResourceDetailField from "../../resource-detail-field";

type CharacterOptionTypeDetailResource = ReturnType<
  typeof characterOptionTypeStore.useLocalizedResource
>;

//------------------------------------------------------------------------------
// Character Option Type Detail
//------------------------------------------------------------------------------

export default function CharacterOptionTypeDetail({
  actions,
  resource,
}: {
  actions?: ResourceDetailAction[];
  resource: CharacterOptionTypeDetailResource;
}) {
  return (
    <ResourceDetail actions={actions} resource={resource}>
      {resource && (resource.currency.value || resource.currency_plural.value) && (
        <SimpleGrid columns={{ base: 1, sm: 2 }} columnGap={6} rowGap={2}>
          {resource.currency.value && (
            <ResourceDetailField label={resource.currency.label}>
              {resource.currency.value}
            </ResourceDetailField>
          )}
          {resource.currency_plural.value && (
            <ResourceDetailField label={resource.currency_plural.label}>
              {resource.currency_plural.value}
            </ResourceDetailField>
          )}
        </SimpleGrid>
      )}
    </ResourceDetail>
  );
}
