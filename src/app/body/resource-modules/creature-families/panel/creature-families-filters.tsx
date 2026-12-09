import { type StackProps, VStack } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { creatureFamilyStore } from "~/models/resources/creature-families/creature-family-store";
import { planeStore } from "~/models/resources/planes/plane-store";
import { useCreatureHabitatOptions } from "~/models/types/creature-habitat";
import { useCreatureTreasureOptions } from "~/models/types/creature-treasure";
import CaptionInput from "~/ui/caption-input";
import InclusionSelect from "~/ui/inclusion-select";

//------------------------------------------------------------------------------
// Creature Families Filters
//------------------------------------------------------------------------------

export default function CreatureFamiliesFilters(props: StackProps) {
  const { t } = useI18nLangContext(i18nContext);
  const [filters, { set: setFilters }] = useCreatureFamilyFilters();
  const habitatOptions = useCreatureHabitatOptions();
  const planeOptions = usePlaneOptions();
  const treasureOptions = useCreatureTreasureOptions();

  return (
    <VStack {...props}>
      <CaptionInput caption={t("habitats")} w="full">
        <InclusionSelect
          includes={filters.habitats}
          onValueChange={(partial) => setFilters({ habitats: { ...filters.habitats, ...partial } })}
          options={habitatOptions}
          placeholder={t("habitats")}
          size="sm"
          w="full"
        />
      </CaptionInput>
      <CaptionInput caption={t("planes")} w="full">
        <InclusionSelect
          buttonProps={{ disabled: !planeOptions.length }}
          includes={filters.plane_ids}
          onValueChange={(partial) =>
            setFilters({ plane_ids: { ...filters.plane_ids, ...partial } })
          }
          options={planeOptions}
          placeholder={t("planes")}
          size="sm"
          w="full"
        />
      </CaptionInput>
      <CaptionInput caption={t("treasures")} w="full">
        <InclusionSelect
          includes={filters.treasures}
          onValueChange={(partial) =>
            setFilters({ treasures: { ...filters.treasures, ...partial } })
          }
          options={treasureOptions}
          placeholder={t("treasures")}
          size="sm"
          w="full"
        />
      </CaptionInput>
    </VStack>
  );
}

//------------------------------------------------------------------------------
// Filter Hooks
//------------------------------------------------------------------------------

const useCreatureFamilyFilters = creatureFamilyStore.useFilters;
const usePlaneOptions = planeStore.useResourceOptions;

//------------------------------------------------------------------------------
// I18n Context
//------------------------------------------------------------------------------

const i18nContext = {
  habitats: { en: "Habitats", it: "Habitat" },
  planes: { en: "Planes", it: "Piani" },
  treasures: { en: "Treasures", it: "Tesoro" },
};
