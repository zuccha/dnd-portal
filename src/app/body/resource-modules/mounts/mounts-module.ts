import type { LocalizedMount } from "~/models/resources/mounts/localized-mount";
import type { Mount } from "~/models/resources/mounts/mount";
import { mountForm, mountFormDataToResource } from "~/models/resources/mounts/mount-form";
import { mountStore } from "~/models/resources/mounts/mount-store";
import { Route } from "~/navigation/routes";
import { createResourceModule } from "../resource-module";
import { createResourcesTableColumns } from "../resources-table-columns";
import MountDetail from "./detail/mount-detail";
import { createMountEditor } from "./mount-editor";
import { MountCard } from "./panel/mount-card";

//------------------------------------------------------------------------------
// Columns
//------------------------------------------------------------------------------

const columns = createResourcesTableColumns<Mount, LocalizedMount>([
  {
    key: "cost",
    label: { en: "Cost", it: "Costo" },
    textAlign: "right",
  },
  {
    key: "cargo",
    label: { en: "Cargo Capacity", it: "Capacità di Carico" },
    textAlign: "right",
  },
  {
    key: "creature",
    label: { en: "Creature", it: "Creatura" },
  },
]);

//------------------------------------------------------------------------------
// Mounts Module
//------------------------------------------------------------------------------

export const resourceModule = createResourceModule(
  mountStore,
  { initialPaletteName: "slate", path: Route.ResourcesMarketMounts },
  {
    album: { AlbumCard: MountCard },
    detail: { Detail: MountDetail },
    filters: { Filters: () => null },
    form: {
      Editor: createMountEditor(mountForm),
      form: mountForm,
      parseFormData: mountFormDataToResource,
    },
    table: { columns },
  },
);
