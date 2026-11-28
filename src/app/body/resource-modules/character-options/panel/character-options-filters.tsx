import { type StackProps, VStack } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { characterOptionTypeStore } from "~/models/resources/character-option-types/character-option-type-store";
import { characterOptionStore } from "~/models/resources/character-options/character-option-store";
import CaptionInput from "~/ui/caption-input";
import InclusionSelect from "~/ui/inclusion-select";

//------------------------------------------------------------------------------
// Character Option Filter Hooks
//------------------------------------------------------------------------------

const useCharacterOptionFilters = characterOptionStore.useFilters;
const useCharacterOptionTypeOptions = characterOptionTypeStore.useResourceOptions;

//------------------------------------------------------------------------------
// Character Options Filters
//------------------------------------------------------------------------------

export default function CharacterOptionsFilters(props: StackProps) {
  const { t } = useI18nLangContext(i18nContext);
  const [filters, { set: setFilters }] = useCharacterOptionFilters();
  const typeOptions = useCharacterOptionTypeOptions();

  return (
    <VStack {...props}>
      <CaptionInput caption={t("types")} w="full">
        <InclusionSelect
          buttonProps={{ disabled: !typeOptions.length }}
          includes={filters.character_option_type_ids ?? {}}
          onValueChange={(character_option_type_ids) => setFilters({ character_option_type_ids })}
          options={typeOptions}
          placeholder={t("types")}
          size="sm"
          w="full"
        />
      </CaptionInput>
    </VStack>
  );
}

//------------------------------------------------------------------------------
// I18n Context
//------------------------------------------------------------------------------

const i18nContext = {
  types: {
    en: "Types",
    it: "Tipi",
  },
};
