import type { Hazard } from "~/models/resources/hazards/hazard";
import type { HazardFormData } from "~/models/resources/hazards/hazard-form";
import type { Form } from "~/utils/form";
import { createResourceEditor } from "../resource-editor";

//------------------------------------------------------------------------------
// Hazard Editor Props
//------------------------------------------------------------------------------

type HazardEditorProps = {
  resource: Hazard;
};

//------------------------------------------------------------------------------
// Create Hazard Editor
//------------------------------------------------------------------------------

export function createHazardEditor(form: Form<HazardFormData>) {
  //----------------------------------------------------------------------------
  // Resource Editor
  //----------------------------------------------------------------------------

  const ResourceEditor = createResourceEditor(form);

  //----------------------------------------------------------------------------
  // Hazard Editor
  //----------------------------------------------------------------------------

  return function HazardEditor({ resource }: HazardEditorProps) {
    return <ResourceEditor resource={resource} />;
  };
}
