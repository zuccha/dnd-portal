import type { WeaponMastery } from "~/models/resources/weapon-masteries/weapon-mastery";
import type { WeaponMasteryFormData } from "~/models/resources/weapon-masteries/weapon-mastery-form";
import type { Form } from "~/utils/form";
import { createResourceEditor } from "../resource-editor";
import { createTextareaField } from "../resource-editor-form";
import { useResourceEditorLang } from "../resource-editor-language-context";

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
  // Description Field
  //----------------------------------------------------------------------------

  const DescriptionField = createTextareaField({
    i18nContext: {
      label: { en: "Description", it: "Descrizione" },
      placeholder: { en: "Describe the mastery", it: "Descrivi la padronanza" },
    },
    inputProps: { rows: 5 },
    translatable: true,
    useField: form.createUseField("description"),
  });

  //----------------------------------------------------------------------------
  // Weapon Mastery Editor
  //----------------------------------------------------------------------------

  return function WeaponMasteryEditor({ resource }: WeaponMasteryEditorProps) {
    const { lang } = useResourceEditorLang();

    return (
      <ResourceEditor resource={resource}>
        <DescriptionField defaultValue={resource.description[lang] ?? ""} />
      </ResourceEditor>
    );
  };
}
