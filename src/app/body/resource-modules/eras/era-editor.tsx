import type { Era } from "~/models/resources/eras/era";
import type { EraFormData } from "~/models/resources/eras/era-form";
import type { Form } from "~/utils/form";
import { createResourceEditor } from "../resource-editor";
import { createNumberInputField } from "../resource-editor-form";

//------------------------------------------------------------------------------
// Era Editor Props
//------------------------------------------------------------------------------

type EraEditorProps = {
  resource: Era;
};

//------------------------------------------------------------------------------
// Create Era Editor
//------------------------------------------------------------------------------

export function createEraEditor(form: Form<EraFormData>) {
  //----------------------------------------------------------------------------
  // Resource Editor
  //----------------------------------------------------------------------------

  const ResourceEditor = createResourceEditor(form);

  //----------------------------------------------------------------------------
  // Number Field
  //----------------------------------------------------------------------------

  const NumberField = createNumberInputField({
    i18nContext: { label: { en: "Era Number", it: "Numero dell'epoca" } },
    useField: form.createUseField("number"),
  });

  //----------------------------------------------------------------------------
  // Era Editor
  //----------------------------------------------------------------------------

  return function EraEditor({ resource }: EraEditorProps) {
    return (
      <ResourceEditor resource={resource}>
        <NumberField defaultValue={resource.number} />
      </ResourceEditor>
    );
  };
}
