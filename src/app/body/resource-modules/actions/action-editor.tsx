import type { Action } from "~/models/resources/actions/action";
import type { ActionFormData } from "~/models/resources/actions/action-form";
import type { Form } from "~/utils/form";
import { createResourceEditor } from "../resource-editor";
import { createTextareaField } from "../resource-editor-form";
import { useResourceEditorLang } from "../resource-editor-language-context";

//------------------------------------------------------------------------------
// Action Editor Props
//------------------------------------------------------------------------------

type ActionEditorProps = {
  resource: Action;
};

//------------------------------------------------------------------------------
// Create Action Editor
//------------------------------------------------------------------------------

export function createActionEditor(form: Form<ActionFormData>) {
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
      placeholder: { en: "Describe the action", it: "Descrivi l'azione" },
    },
    inputProps: { rows: 5 },
    translatable: true,
    useField: form.createUseField("description"),
  });

  //----------------------------------------------------------------------------
  // Action Editor
  //----------------------------------------------------------------------------

  return function ActionEditor({ resource }: ActionEditorProps) {
    const { lang } = useResourceEditorLang();

    return (
      <ResourceEditor resource={resource}>
        <DescriptionField defaultValue={resource.description[lang] ?? ""} />
      </ResourceEditor>
    );
  };
}
