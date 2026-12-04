import type { Hazard } from "~/models/resources/hazards/hazard";
import type { HazardFormData } from "~/models/resources/hazards/hazard-form";
import type { Form } from "~/utils/form";
import { createResourceEditor } from "../resource-editor";
import { createTextareaField } from "../resource-editor-form";
import { useResourceEditorLang } from "../resource-editor-language-context";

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
  // Description Field
  //----------------------------------------------------------------------------

  const DescriptionField = createTextareaField({
    i18nContext: {
      label: { en: "Description", it: "Descrizione" },
      placeholder: { en: "Describe the hazard", it: "Descrivi il pericolo" },
    },
    inputProps: { rows: 5 },
    translatable: true,
    useField: form.createUseField("description"),
  });

  //----------------------------------------------------------------------------
  // Hazard Editor
  //----------------------------------------------------------------------------

  return function HazardEditor({ resource }: HazardEditorProps) {
    const { lang } = useResourceEditorLang();

    return (
      <ResourceEditor resource={resource}>
        <DescriptionField defaultValue={resource.description[lang] ?? ""} />
      </ResourceEditor>
    );
  };
}
