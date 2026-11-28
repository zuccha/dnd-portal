import type { CharacterOptionType } from "~/models/resources/character-option-types/character-option-type";
import {
  characterOptionTypeForm,
  characterOptionTypeFormDataToResource,
} from "~/models/resources/character-option-types/character-option-type-form";
import { characterOptionTypeStore } from "~/models/resources/character-option-types/character-option-type-store";
import type { LocalizedCharacterOptionType } from "~/models/resources/character-option-types/localized-character-option-type";
import { Route } from "~/navigation/routes";
import { createResourceModule } from "../resource-module";
import { createResourcesTableColumns } from "../resources-table-columns";
import { createCharacterOptionTypeEditor } from "./character-option-type-editor";
import CharacterOptionTypeDetail from "./detail/character-option-type-detail";
import { CharacterOptionTypeCard } from "./panel/character-option-type-card";
import CharacterOptionTypesFilters from "./panel/character-option-types-filters";

//------------------------------------------------------------------------------
// Columns
//------------------------------------------------------------------------------

const columns = createResourcesTableColumns<CharacterOptionType, LocalizedCharacterOptionType>([
  {
    key: "currency",
    label: { en: "Currency", it: "Valuta" },
  },
]);

//------------------------------------------------------------------------------
// Character Option Types Module
//------------------------------------------------------------------------------

export const resourceModule = createResourceModule(
  characterOptionTypeStore,
  { initialPaletteName: "sage", path: Route.ResourcesCharacterOptionTypes },
  {
    album: { AlbumCard: CharacterOptionTypeCard },
    detail: { Detail: CharacterOptionTypeDetail },
    filters: { Filters: CharacterOptionTypesFilters },
    form: {
      Editor: createCharacterOptionTypeEditor(characterOptionTypeForm),
      form: characterOptionTypeForm,
      parseFormData: characterOptionTypeFormDataToResource,
    },
    table: { columns },
  },
);
