import {
  creatureConditionForm,
  creatureConditionFormDataToResource,
} from "~/models/resources/creature-conditions/creature-condition-form";
import { creatureConditionStore } from "~/models/resources/creature-conditions/creature-condition-store";
import { Route } from "~/navigation/routes";
import { createResourceModule } from "../resource-module";
import { createResourcesTableColumns } from "../resources-table-columns";
import { createCreatureConditionEditor } from "./creature-condition-editor";
import CreatureConditionDetail from "./detail/creature-condition-detail";
import { CreatureConditionCard } from "./panel/creature-condition-card";

//------------------------------------------------------------------------------
// Conditions Module
//------------------------------------------------------------------------------

export const resourceModule = createResourceModule(
  creatureConditionStore,
  { initialPaletteName: "sage", path: Route.ResourcesRulesConditions },
  {
    album: { AlbumCard: CreatureConditionCard },
    detail: { Detail: CreatureConditionDetail },
    filters: { Filters: () => null },
    form: {
      Editor: createCreatureConditionEditor(creatureConditionForm),
      form: creatureConditionForm,
      parseFormData: creatureConditionFormDataToResource,
    },
    table: { columns: createResourcesTableColumns([]), hasDescription: true },
  },
);
