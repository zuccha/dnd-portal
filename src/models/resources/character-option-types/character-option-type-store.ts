import { createResourceStore } from "../resource-store";
import {
  defaultCharacterOptionType,
  characterOptionTypeTranslationFields,
} from "./character-option-type";
import {
  characterOptionTypeFiltersSchema,
  characterOptionTypeOrderOptions,
  defaultCharacterOptionTypeFilters,
} from "./character-option-type-filters";
import {
  localizeCharacterOptionType,
  useCharacterOptionTypeLocalizationContext,
} from "./localized-character-option-type";

//------------------------------------------------------------------------------
// Character Option Type Store
//------------------------------------------------------------------------------

export const characterOptionTypeStore = createResourceStore("character_option_type", {
  defaultFilters: defaultCharacterOptionTypeFilters,
  defaultResource: defaultCharacterOptionType,
  displayName: { en: "Character Option Types", it: "Tipi di Opzione" },
  filtersSchema: characterOptionTypeFiltersSchema,
  orderOptions: characterOptionTypeOrderOptions,
  translationFields: characterOptionTypeTranslationFields,
  localizeResource: localizeCharacterOptionType,
  useLocalizationContext: useCharacterOptionTypeLocalizationContext,
});
