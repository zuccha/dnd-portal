import { matchesInclusion } from "../resource-filtering";
import { createResourceStore } from "../resource-store";
import { characterOptionTranslationFields, defaultCharacterOption } from "./character-option";
import {
  characterOptionFiltersSchema,
  characterOptionOrderOptions,
  defaultCharacterOptionFilters,
} from "./character-option-filters";
import {
  localizeCharacterOption,
  useCharacterOptionLocalizationContext,
} from "./localized-character-option";

//------------------------------------------------------------------------------
// Character Option Store
//------------------------------------------------------------------------------

export const characterOptionStore = createResourceStore("character_option", {
  defaultFilters: defaultCharacterOptionFilters,
  defaultResource: defaultCharacterOption,
  displayName: { en: "Options", it: "Opzioni" },
  filtersSchema: characterOptionFiltersSchema,
  matchesResource: (option, filters) =>
    matchesInclusion(option.character_option_type_id, filters.character_option_type_ids),
  orderOptions: characterOptionOrderOptions,
  translationFields: characterOptionTranslationFields,
  localizeResource: localizeCharacterOption,
  useLocalizationContext: useCharacterOptionLocalizationContext,
});
