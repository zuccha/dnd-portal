import { actionForm, actionFormDataToResource } from "~/models/resources/actions/action-form";
import { actionStore } from "~/models/resources/actions/action-store";
import { Route } from "~/navigation/routes";
import { createResourceModule } from "../resource-module";
import { createResourcesTableColumns } from "../resources-table-columns";
import { createActionEditor } from "./action-editor";
import ActionDetail from "./detail/action-detail";
import { ActionCard } from "./panel/action-card";

//------------------------------------------------------------------------------
// Actions Module
//------------------------------------------------------------------------------

export const resourceModule = createResourceModule(
  actionStore,
  { initialPaletteName: "sage", path: Route.ResourcesRulesActions },
  {
    album: { AlbumCard: ActionCard },
    detail: { Detail: ActionDetail },
    filters: { Filters: () => null },
    form: {
      Editor: createActionEditor(actionForm),
      form: actionForm,
      parseFormData: actionFormDataToResource,
    },
    table: { columns: createResourcesTableColumns([]), hasDescription: true },
  },
);
