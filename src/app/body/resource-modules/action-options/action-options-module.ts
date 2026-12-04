import type { ActionOption } from "~/models/resources/action-options/action-option";
import {
  actionOptionForm,
  actionOptionFormDataToResource,
} from "~/models/resources/action-options/action-option-form";
import { actionOptionStore } from "~/models/resources/action-options/action-option-store";
import type { LocalizedActionOption } from "~/models/resources/action-options/localized-action-option";
import { Route } from "~/navigation/routes";
import { createResourceModule } from "../resource-module";
import { createResourcesTableColumns } from "../resources-table-columns";
import { createActionOptionEditor } from "./action-option-editor";
import ActionOptionDetail from "./detail/action-option-detail";
import { ActionOptionCard } from "./panel/action-option-card";

//------------------------------------------------------------------------------
// Action Options Module
//------------------------------------------------------------------------------

export const resourceModule = createResourceModule(
  actionOptionStore,
  { initialPaletteName: "sage", path: Route.ResourcesRulesActionOptions },
  {
    album: { AlbumCard: ActionOptionCard },
    detail: { Detail: ActionOptionDetail },
    filters: { Filters: () => null },
    form: {
      Editor: createActionOptionEditor(actionOptionForm),
      form: actionOptionForm,
      parseFormData: actionOptionFormDataToResource,
    },
    table: {
      columns: createResourcesTableColumns<ActionOption, LocalizedActionOption>([
        { key: "action", label: { en: "Action", it: "Azione" } },
      ]),
      hasDescription: true,
    },
  },
);
