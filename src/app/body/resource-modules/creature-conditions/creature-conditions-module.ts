import {
  creatureConditionForm,
  creatureConditionFormDataToResource,
} from "~/models/resources/creature-conditions/creature-condition-form";
import { creatureConditionStore } from "~/models/resources/creature-conditions/creature-condition-store";
import { Route } from "~/navigation/routes";
import ResourceDetail from "../resource-detail";
import { createResourceModule } from "../resource-module";
import { ResourcePokerCard } from "../resource-poker-card";
import { createResourcesTableColumns } from "../resources-table-columns";
import { createCreatureConditionEditor } from "./creature-condition-editor";

//------------------------------------------------------------------------------
// Conditions Module
//------------------------------------------------------------------------------

export const resourceModule = createResourceModule(
  creatureConditionStore,
  { initialPaletteName: "sage", path: Route.ResourcesRulesConditions },
  {
    album: { AlbumCard: ResourcePokerCard },
    detail: { Detail: ResourceDetail },
    filters: { Filters: () => null },
    form: {
      Editor: createCreatureConditionEditor(creatureConditionForm),
      form: creatureConditionForm,
      parseFormData: creatureConditionFormDataToResource,
    },
    table: { columns: createResourcesTableColumns([]) },
  },
);
