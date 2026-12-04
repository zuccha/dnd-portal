import type { Era } from "~/models/resources/eras/era";
import type { EraFormData } from "~/models/resources/eras/era-form";
import type { Form } from "~/utils/form";
import { createResourceEditor } from "../resource-editor";
import { createNumberInputField, createTextareaField } from "../resource-editor-form";
import { useResourceEditorLang } from "../resource-editor-language-context";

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
  // Description Field
  //----------------------------------------------------------------------------

  const DescriptionField = createTextareaField({
    i18nContext: {
      label: { en: "Description", it: "Descrizione" },
      placeholder: { en: "Describe the era", it: "Descrivi l'epoca" },
    },
    inputProps: { rows: 5 },
    translatable: true,
    useField: form.createUseField("description"),
  });

  //----------------------------------------------------------------------------
  // Era Editor
  //----------------------------------------------------------------------------

  return function EraEditor({ resource }: EraEditorProps) {
    const { lang } = useResourceEditorLang();

    return (
      <ResourceEditor resource={resource}>
        <NumberField defaultValue={resource.number} />
        <DescriptionField defaultValue={resource.description[lang] ?? ""} />
      </ResourceEditor>
    );
  };
}
