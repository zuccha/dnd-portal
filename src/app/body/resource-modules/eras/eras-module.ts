import type { Era } from "~/models/resources/eras/era";
import { eraForm, eraFormDataToResource } from "~/models/resources/eras/era-form";
import { eraStore } from "~/models/resources/eras/era-store";
import type { LocalizedEra } from "~/models/resources/eras/localized-era";
import { Route } from "~/navigation/routes";
import { createResourceModule } from "../resource-module";
import { createResourcesTableColumns } from "../resources-table-columns";
import EraDetail from "./detail/era-detail";
import { createEraEditor } from "./era-editor";
import { EraCard } from "./panel/era-card";

//------------------------------------------------------------------------------
// Era Columns
//------------------------------------------------------------------------------

const columns = createResourcesTableColumns<Era, LocalizedEra>([
  { key: "number", label: { en: "Number", it: "Numero" } },
]);

//------------------------------------------------------------------------------
// Eras Module
//------------------------------------------------------------------------------

export const resourceModule = createResourceModule(
  eraStore,
  { initialPaletteName: "moss", path: Route.ResourcesChronologyEras },
  {
    album: { AlbumCard: EraCard },
    detail: { Detail: EraDetail },
    filters: { Filters: () => null },
    form: {
      Editor: createEraEditor(eraForm),
      form: eraForm,
      parseFormData: eraFormDataToResource,
    },
    table: { columns, hasDescription: true },
  },
);
