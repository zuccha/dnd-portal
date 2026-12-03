import { actionForm, actionFormDataToResource } from "~/models/resources/actions/action-form";
import { actionStore } from "~/models/resources/actions/action-store";
import { Route } from "~/navigation/routes";
import ResourceDetail from "../resource-detail";
import { createResourceModule } from "../resource-module";
import { ResourcePokerCard } from "../resource-poker-card";
import { createResourcesTableColumns } from "../resources-table-columns";
import { createActionEditor } from "./action-editor";

//------------------------------------------------------------------------------
// Actions Module
//------------------------------------------------------------------------------

export const resourceModule = createResourceModule(
  actionStore,
  { initialPaletteName: "sage", path: Route.ResourcesRulesActions },
  {
    album: { AlbumCard: ResourcePokerCard },
    detail: { Detail: ResourceDetail },
    filters: { Filters: () => null },
    form: {
      Editor: createActionEditor(actionForm),
      form: actionForm,
      parseFormData: actionFormDataToResource,
    },
    table: { columns: createResourcesTableColumns([]) },
  },
);
