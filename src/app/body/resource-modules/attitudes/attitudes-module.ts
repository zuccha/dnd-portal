import {
  attitudeForm,
  attitudeFormDataToResource,
} from "~/models/resources/attitudes/attitude-form";
import { attitudeStore } from "~/models/resources/attitudes/attitude-store";
import { Route } from "~/navigation/routes";
import { createResourceModule } from "../resource-module";
import { createResourcesTableColumns } from "../resources-table-columns";
import { createAttitudeEditor } from "./attitude-editor";
import AttitudeDetail from "./detail/attitude-detail";
import { AttitudeCard } from "./panel/attitude-card";

//------------------------------------------------------------------------------
// Attitudes Module
//------------------------------------------------------------------------------

export const resourceModule = createResourceModule(
  attitudeStore,
  { initialPaletteName: "sage", path: Route.ResourcesRulesAttitudes },
  {
    album: { AlbumCard: AttitudeCard },
    detail: { Detail: AttitudeDetail },
    filters: { Filters: () => null },
    form: {
      Editor: createAttitudeEditor(attitudeForm),
      form: attitudeForm,
      parseFormData: attitudeFormDataToResource,
    },
    table: { columns: createResourcesTableColumns([]), hasDescription: true },
  },
);
