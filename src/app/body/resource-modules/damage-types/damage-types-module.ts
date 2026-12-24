import {
  damageTypeForm,
  damageTypeFormDataToResource,
} from "~/models/resources/damage-types/damage-type-form";
import { damageTypeStore } from "~/models/resources/damage-types/damage-type-store";
import { Route } from "~/navigation/routes";
import { createResourceModule } from "../resource-module";
import { createResourcesTableColumns } from "../resources-table-columns";
import { createDamageTypeEditor } from "./damage-type-editor";
import DamageTypeDetail from "./detail/damage-type-detail";
import { DamageTypeCard } from "./panel/damage-type-card";

//------------------------------------------------------------------------------
// Damage Types Module
//------------------------------------------------------------------------------

export const resourceModule = createResourceModule(
  damageTypeStore,
  { initialPaletteName: "rose", path: Route.ResourcesRulesDamageTypes },
  {
    album: { AlbumCard: DamageTypeCard },
    detail: { Detail: DamageTypeDetail },
    filters: { Filters: () => null },
    form: {
      Editor: createDamageTypeEditor(damageTypeForm),
      form: damageTypeForm,
      parseFormData: damageTypeFormDataToResource,
    },
    table: { columns: createResourcesTableColumns([]) },
  },
);
