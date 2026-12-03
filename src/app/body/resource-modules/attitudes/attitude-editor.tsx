import type { Attitude } from "~/models/resources/attitudes/attitude";
import type { AttitudeFormData } from "~/models/resources/attitudes/attitude-form";
import type { Form } from "~/utils/form";
import { createResourceEditor } from "../resource-editor";
import { createTextareaField } from "../resource-editor-form";
import { useResourceEditorLang } from "../resource-editor-language-context";

//------------------------------------------------------------------------------
// Attitude Editor Props
//------------------------------------------------------------------------------

type AttitudeEditorProps = {
  resource: Attitude;
};

//------------------------------------------------------------------------------
// Create Attitude Editor
//------------------------------------------------------------------------------

export function createAttitudeEditor(form: Form<AttitudeFormData>) {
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
      placeholder: { en: "Describe the attitude", it: "Descrivi l'atteggiamento" },
    },
    inputProps: { rows: 5 },
    translatable: true,
    useField: form.createUseField("description"),
  });

  //----------------------------------------------------------------------------
  // Attitude Editor
  //----------------------------------------------------------------------------

  return function AttitudeEditor({ resource }: AttitudeEditorProps) {
    const { lang } = useResourceEditorLang();

    return (
      <ResourceEditor resource={resource}>
        <DescriptionField defaultValue={resource.description[lang] ?? ""} />
      </ResourceEditor>
    );
  };
}
