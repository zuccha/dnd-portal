import type { Action } from "~/models/resources/actions/action";
import type { ActionFormData } from "~/models/resources/actions/action-form";
import type { Form } from "~/utils/form";
import { createResourceEditor } from "../resource-editor";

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
  // Action Editor
  //----------------------------------------------------------------------------

  return function ActionEditor({ resource }: ActionEditorProps) {
    return <ResourceEditor resource={resource} />;
  };
}
