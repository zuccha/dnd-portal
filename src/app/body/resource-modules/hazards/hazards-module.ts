import { hazardForm, hazardFormDataToResource } from "~/models/resources/hazards/hazard-form";
import { hazardStore } from "~/models/resources/hazards/hazard-store";
import { Route } from "~/navigation/routes";
import { createResourceModule } from "../resource-module";
import { createResourcesTableColumns } from "../resources-table-columns";
import HazardDetail from "./detail/hazard-detail";
import { createHazardEditor } from "./hazard-editor";
import { HazardCard } from "./panel/hazard-card";

//------------------------------------------------------------------------------
// Hazards Module
//------------------------------------------------------------------------------

export const resourceModule = createResourceModule(
  hazardStore,
  { initialPaletteName: "sage", path: Route.ResourcesRulesHazards },
  {
    album: { AlbumCard: HazardCard },
    detail: { Detail: HazardDetail },
    filters: { Filters: () => null },
    form: {
      Editor: createHazardEditor(hazardForm),
      form: hazardForm,
      parseFormData: hazardFormDataToResource,
    },
    table: { columns: createResourcesTableColumns([]), hasDescription: true },
  },
);
