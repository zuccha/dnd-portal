import {
  weaponMasteryForm,
  weaponMasteryFormDataToResource,
} from "~/models/resources/weapon-masteries/weapon-mastery-form";
import { weaponMasteryStore } from "~/models/resources/weapon-masteries/weapon-mastery-store";
import { Route } from "~/navigation/routes";
import ResourceDetail from "../resource-detail";
import { createResourceModule } from "../resource-module";
import { ResourcePokerCard } from "../resource-poker-card";
import { createResourcesTableColumns } from "../resources-table-columns";
import { createWeaponMasteryEditor } from "./weapon-mastery-editor";

//------------------------------------------------------------------------------
// Weapon Masteries Module
//------------------------------------------------------------------------------

export const resourceModule = createResourceModule(
  weaponMasteryStore,
  { initialPaletteName: "sage", path: Route.ResourcesEquipmentWeaponMasteries },
  {
    album: { AlbumCard: ResourcePokerCard },
    detail: { Detail: ResourceDetail },
    filters: { Filters: () => null },
    form: {
      Editor: createWeaponMasteryEditor(weaponMasteryForm),
      form: weaponMasteryForm,
      parseFormData: weaponMasteryFormDataToResource,
    },
    table: { columns: createResourcesTableColumns([]) },
  },
);
