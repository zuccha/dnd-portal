import { SimpleGrid } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { characterOptionStore } from "~/models/resources/character-options/character-option-store";
import { resourceDetailRoute } from "~/navigation/routes";
import RouterLink from "~/ui/router-link";
import ResourceDetail, { type ResourceDetailAction } from "../../resource-detail";
import ResourceDetailField from "../../resource-detail-field";

type CharacterOptionDetailResource = ReturnType<typeof characterOptionStore.useLocalizedResource>;

//------------------------------------------------------------------------------
// Character Option Detail
//------------------------------------------------------------------------------

export default function CharacterOptionDetail({
  actions,
  resource,
}: {
  actions?: ResourceDetailAction[];
  resource: CharacterOptionDetailResource;
}) {
  const { t } = useI18nLangContext(i18nContext);

  return (
    <ResourceDetail actions={actions} resource={resource}>
      {resource && (
        <SimpleGrid columns={{ base: 1, sm: 3 }} columnGap={6} rowGap={2}>
          {resource.character_option_type && (
            <ResourceDetailField label={t("type")}>
              <RouterLink
                to={resourceDetailRoute(
                  resource.character_option_type.kind,
                  resource.character_option_type.id,
                )}
              >
                {resource.character_option_type.name}
              </RouterLink>
            </ResourceDetailField>
          )}
          {resource.minimum_class_level.value && (
            <ResourceDetailField label={resource.minimum_class_level.label}>
              {resource.minimum_class_level.value}
            </ResourceDetailField>
          )}
          {resource.cost.value && (
            <ResourceDetailField label={resource.cost.label}>
              {resource.cost.value}
            </ResourceDetailField>
          )}
          {resource.prerequisite.value && (
            <ResourceDetailField label={resource.prerequisite.label}>
              {resource.prerequisite.value}
            </ResourceDetailField>
          )}
        </SimpleGrid>
      )}
    </ResourceDetail>
  );
}

//------------------------------------------------------------------------------
// I18n Context
//------------------------------------------------------------------------------

const i18nContext = {
  type: {
    en: "Type",
    it: "Tipo",
  },
};
