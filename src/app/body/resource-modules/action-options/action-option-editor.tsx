import type { ActionOption } from "~/models/resources/action-options/action-option";
import type { ActionOptionFormData } from "~/models/resources/action-options/action-option-form";
import { actionStore } from "~/models/resources/actions/action-store";
import type { Form } from "~/utils/form";
import { createResourceEditor } from "../resource-editor";
import { createSingleResourceField } from "../resource-editor-form";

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
  // Action Option Editor
  //----------------------------------------------------------------------------

  return function ActionOptionEditor({ resource, sourceId }: ActionOptionEditorProps) {
    return (
      <ResourceEditor resource={resource}>
        <ActionField defaultValue={resource.action_id} sourceId={sourceId} />
      </ResourceEditor>
    );
  };
}

const useActionOptions = actionStore.useResourceOptions;
