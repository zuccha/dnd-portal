import {
  weaponMasteryForm,
  weaponMasteryFormDataToResource,
} from "~/models/resources/weapon-masteries/weapon-mastery-form";
import { weaponMasteryStore } from "~/models/resources/weapon-masteries/weapon-mastery-store";
import { Route } from "~/navigation/routes";
import { createResourceModule } from "../resource-module";
import { createResourcesTableColumns } from "../resources-table-columns";
import WeaponMasteryDetail from "./detail/weapon-mastery-detail";
import { WeaponMasteryCard } from "./panel/weapon-mastery-card";
import { createWeaponMasteryEditor } from "./weapon-mastery-editor";

//------------------------------------------------------------------------------
// Weapon Masteries Module
//------------------------------------------------------------------------------

export const resourceModule = createResourceModule(
  weaponMasteryStore,
  { initialPaletteName: "sage", path: Route.ResourcesEquipmentWeaponMasteries },
  {
    album: { AlbumCard: WeaponMasteryCard },
    detail: { Detail: WeaponMasteryDetail },
    filters: { Filters: () => null },
    form: {
      Editor: createWeaponMasteryEditor(weaponMasteryForm),
      form: weaponMasteryForm,
      parseFormData: weaponMasteryFormDataToResource,
    },
    table: { columns: createResourcesTableColumns([]), hasDescription: true },
  },
);
