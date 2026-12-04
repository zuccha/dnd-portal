import {
  deityDomainForm,
  deityDomainFormDataToResource,
} from "~/models/resources/deity-domains/deity-domain-form";
import { deityDomainStore } from "~/models/resources/deity-domains/deity-domain-store";
import { Route } from "~/navigation/routes";
import { createResourceModule } from "../resource-module";
import { createResourcesTableColumns } from "../resources-table-columns";
import { createDeityDomainEditor } from "./deity-domain-editor";
import DeityDomainDetail from "./detail/deity-domain-detail";
import { DeityDomainCard } from "./panel/deity-domain-card";

//------------------------------------------------------------------------------
// Deity Domains Module
//------------------------------------------------------------------------------

export const resourceModule = createResourceModule(
  deityDomainStore,
  { initialPaletteName: "moss", path: Route.ResourcesWorldDeityDomains },
  {
    album: { AlbumCard: DeityDomainCard },
    detail: { Detail: DeityDomainDetail },
    filters: { Filters: () => null },
    form: {
      Editor: createDeityDomainEditor(deityDomainForm),
      form: deityDomainForm,
      parseFormData: deityDomainFormDataToResource,
    },
    table: { columns: createResourcesTableColumns([]), hasDescription: true },
  },
);
