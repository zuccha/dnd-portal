import type { Attitude } from "~/models/resources/attitudes/attitude";
import type { AttitudeFormData } from "~/models/resources/attitudes/attitude-form";
import type { Form } from "~/utils/form";
import { createResourceEditor } from "../resource-editor";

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
  // Attitude Editor
  //----------------------------------------------------------------------------

  return function AttitudeEditor({ resource }: AttitudeEditorProps) {
    return <ResourceEditor resource={resource} />;
  };
}
