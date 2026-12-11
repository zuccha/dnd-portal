import type { WeaponMastery } from "~/models/resources/weapon-masteries/weapon-mastery";
import type { WeaponMasteryFormData } from "~/models/resources/weapon-masteries/weapon-mastery-form";
import type { Form } from "~/utils/form";
import { createResourceEditor } from "../resource-editor";

//------------------------------------------------------------------------------
// Weapon Mastery Editor Props
//------------------------------------------------------------------------------

type WeaponMasteryEditorProps = {
  resource: WeaponMastery;
};

//------------------------------------------------------------------------------
// Create Weapon Mastery Editor
//------------------------------------------------------------------------------

export function createWeaponMasteryEditor(form: Form<WeaponMasteryFormData>) {
  //----------------------------------------------------------------------------
  // Resource Editor
  //----------------------------------------------------------------------------

  const ResourceEditor = createResourceEditor(form);

  //----------------------------------------------------------------------------
  // Weapon Mastery Editor
  //----------------------------------------------------------------------------

  return function WeaponMasteryEditor({ resource }: WeaponMasteryEditorProps) {
    return <ResourceEditor resource={resource} />;
  };
}
