import type { CharacterOption } from "~/models/resources/character-options/character-option";
import {
  characterOptionForm,
  characterOptionFormDataToResource,
} from "~/models/resources/character-options/character-option-form";
import { characterOptionStore } from "~/models/resources/character-options/character-option-store";
import type { LocalizedCharacterOption } from "~/models/resources/character-options/localized-character-option";
import { Route } from "~/navigation/routes";
import { createResourceModule } from "../resource-module";
import { createResourcesTableColumns } from "../resources-table-columns";
import { createCharacterOptionEditor } from "./character-option-editor";
import CharacterOptionDetail from "./detail/character-option-detail";
import { CharacterOptionCard } from "./panel/character-option-card";
import CharacterOptionsFilters from "./panel/character-options-filters";

//------------------------------------------------------------------------------
// Columns
//------------------------------------------------------------------------------

const columns = createResourcesTableColumns<CharacterOption, LocalizedCharacterOption>([
  {
    key: "character_option_type_name",
    label: { en: "Type", it: "Tipo" },
  },
  {
    key: "cost",
    label: { en: "Cost", it: "Costo" },
    textAlign: "right",
    w: "1%",
  },
  {
    key: "minimum_class_level",
    label: { en: "Min. Class Level", it: "Livello Min. di Classe" },
    textAlign: "right",
    w: "1%",
  },
  {
    key: "prerequisite",
    label: { en: "Prerequisite", it: "Prerequisito" },
  },
]);

//------------------------------------------------------------------------------
// Character Options Module
//------------------------------------------------------------------------------

export const resourceModule = createResourceModule(
  characterOptionStore,
  { initialPaletteName: "azure", path: Route.ResourcesCharacterOptions },
  {
    album: { AlbumCard: CharacterOptionCard },
    detail: { Detail: CharacterOptionDetail },
    filters: { Filters: CharacterOptionsFilters },
    form: {
      Editor: createCharacterOptionEditor(characterOptionForm),
      form: characterOptionForm,
      parseFormData: characterOptionFormDataToResource,
    },
    table: { columns, hasDescription: true },
  },
);
