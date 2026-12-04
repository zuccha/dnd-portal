import type { DeityDomain } from "~/models/resources/deity-domains/deity-domain";
import type { DeityDomainFormData } from "~/models/resources/deity-domains/deity-domain-form";
import type { Form } from "~/utils/form";
import { createResourceEditor } from "../resource-editor";
import { createTextareaField } from "../resource-editor-form";
import { useResourceEditorLang } from "../resource-editor-language-context";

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
  // Description Field
  //----------------------------------------------------------------------------

  const DescriptionField = createTextareaField({
    i18nContext: {
      label: { en: "Description", it: "Descrizione" },
      placeholder: { en: "Describe the domain", it: "Descrivi il dominio" },
    },
    inputProps: { rows: 5 },
    translatable: true,
    useField: form.createUseField("description"),
  });

  //----------------------------------------------------------------------------
  // DeityDomain Editor
  //----------------------------------------------------------------------------

  return function DeityDomainEditor({ resource }: DeityDomainEditorProps) {
    const { lang } = useResourceEditorLang();

    return (
      <ResourceEditor resource={resource}>
        <DescriptionField defaultValue={resource.description[lang] ?? ""} />
      </ResourceEditor>
    );
  };
}
