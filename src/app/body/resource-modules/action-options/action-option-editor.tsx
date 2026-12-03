import type { ActionOption } from "~/models/resources/action-options/action-option";
import type { ActionOptionFormData } from "~/models/resources/action-options/action-option-form";
import { actionStore } from "~/models/resources/actions/action-store";
import type { Form } from "~/utils/form";
import { createResourceEditor } from "../resource-editor";
import { createSingleResourceField, createTextareaField } from "../resource-editor-form";
import { useResourceEditorLang } from "../resource-editor-language-context";

//------------------------------------------------------------------------------
// Action Option Editor Props
//------------------------------------------------------------------------------

type ActionOptionEditorProps = {
  resource: ActionOption;
  sourceId: string;
};

//------------------------------------------------------------------------------
// Create Action Option Editor
//------------------------------------------------------------------------------

export function createActionOptionEditor(form: Form<ActionOptionFormData>) {
  //----------------------------------------------------------------------------
  // Resource Editor
  //----------------------------------------------------------------------------

  const ResourceEditor = createResourceEditor(form);

  //----------------------------------------------------------------------------
  // Action Field
  //----------------------------------------------------------------------------

  const ActionField = createSingleResourceField({
    i18nContext: {
      label: { en: "Action", it: "Azione" },
      placeholder: { en: "Search actions", it: "Cerca azioni" },
    },
    useField: form.createUseField("action_id"),
    useOptions: useActionOptions,
  });

  //----------------------------------------------------------------------------
  // Description Field
  //----------------------------------------------------------------------------

  const DescriptionField = createTextareaField({
    i18nContext: {
      label: { en: "Description", it: "Descrizione" },
      placeholder: { en: "Describe the action option", it: "Descrivi l'opzione d'azione" },
    },
    inputProps: { rows: 5 },
    translatable: true,
    useField: form.createUseField("description"),
  });

  //----------------------------------------------------------------------------
  // Action Option Editor
  //----------------------------------------------------------------------------

  return function ActionOptionEditor({ resource, sourceId }: ActionOptionEditorProps) {
    const { lang } = useResourceEditorLang();

    return (
      <ResourceEditor resource={resource}>
        <ActionField defaultValue={resource.action_id} sourceId={sourceId} />
        <DescriptionField defaultValue={resource.description[lang] ?? ""} />
      </ResourceEditor>
    );
  };
}

const useActionOptions = actionStore.useResourceOptions;
