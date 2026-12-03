import type { WeaponMastery } from "~/models/resources/weapon-masteries/weapon-mastery";
import { weaponMasteryForm } from "~/models/resources/weapon-masteries/weapon-mastery-form";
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
// Weapon Mastery Editor
//------------------------------------------------------------------------------

export default function WeaponMasteryEditor({ resource }: WeaponMasteryEditorProps) {
  const { lang } = useResourceEditorLang();
  return (
    <ResourceEditor resource={resource}>
      <DescriptionField defaultValue={resource.description[lang] ?? ""} />
    </ResourceEditor>
  );
}

//------------------------------------------------------------------------------
// Resource Editor
//------------------------------------------------------------------------------

const ResourceEditor = createResourceEditor(weaponMasteryForm);

//------------------------------------------------------------------------------
// Description Field
//------------------------------------------------------------------------------

const DescriptionField = createTextareaField({
  i18nContext: {
    label: { en: "Description", it: "Descrizione" },
    placeholder: { en: "Describe the mastery", it: "Descrivi la padronanza" },
  },
  inputProps: { rows: 5 },
  translatable: true,
  useField: weaponMasteryForm.createUseField("description"),
});
