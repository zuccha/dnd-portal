import { SimpleGrid } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { creatureFamilyStore } from "~/models/resources/creature-families/creature-family-store";
import ResourceDetail, { type ResourceDetailAction } from "../../resource-detail";
import ResourceDetailField from "../../resource-detail-field";
import ResourceDetailLinks from "../../resource-detail-links";

//------------------------------------------------------------------------------
// Creature Family Detail Resource
//------------------------------------------------------------------------------

type CreatureFamilyDetailResource = ReturnType<typeof creatureFamilyStore.useLocalizedResource>;

//------------------------------------------------------------------------------
// Creature Family Detail
//------------------------------------------------------------------------------

export default function CreatureFamilyDetail({
  actions,
  resource,
}: {
  actions?: ResourceDetailAction[];
  resource: CreatureFamilyDetailResource;
}) {
  const family = resource;
  const { t } = useI18nLangContext(i18nContext);

  return (
    <ResourceDetail actions={actions} resource={family}>
      {family && (
        <SimpleGrid columns={{ base: 1, sm: 1 }} columnGap={6} rowGap={3}>
          <ResourceDetailField label={family.treasures.label}>
            {family.treasures.value || t("none")}
          </ResourceDetailField>
          <ResourceDetailField label={family.habitats.label}>
            {family.habitats.value || t("none")}
          </ResourceDetailField>
          <ResourceDetailField label={family.planes.label}>
            {family.planes.resources.length > 0 ? (
              <ResourceDetailLinks resources={family.planes.resources} />
            ) : (
              t("none")
            )}
          </ResourceDetailField>
        </SimpleGrid>
      )}
    </ResourceDetail>
  );
}

//------------------------------------------------------------------------------
// I18n Context
//------------------------------------------------------------------------------

const i18nContext = {
  none: { en: "None", it: "Nessuno" },
};
