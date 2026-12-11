import type { DeityDomain } from "~/models/resources/deity-domains/deity-domain";
import type { DeityDomainFormData } from "~/models/resources/deity-domains/deity-domain-form";
import type { Form } from "~/utils/form";
import { createResourceEditor } from "../resource-editor";

//------------------------------------------------------------------------------
// DeityDomain Editor Props
//------------------------------------------------------------------------------

type DeityDomainEditorProps = {
  resource: DeityDomain;
};

//------------------------------------------------------------------------------
// Create DeityDomain Editor
//------------------------------------------------------------------------------

export function createDeityDomainEditor(form: Form<DeityDomainFormData>) {
  //----------------------------------------------------------------------------
  // Resource Editor
  //----------------------------------------------------------------------------

  const ResourceEditor = createResourceEditor(form);

  //----------------------------------------------------------------------------
  // DeityDomain Editor
  //----------------------------------------------------------------------------

  return function DeityDomainEditor({ resource }: DeityDomainEditorProps) {
    return <ResourceEditor resource={resource} />;
  };
}
