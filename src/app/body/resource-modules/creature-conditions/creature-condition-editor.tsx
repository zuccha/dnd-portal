import type { CreatureCondition } from "~/models/resources/creature-conditions/creature-condition";
import type { CreatureConditionFormData } from "~/models/resources/creature-conditions/creature-condition-form";
import type { Form } from "~/utils/form";
import { createResourceEditor } from "../resource-editor";
import { createTextareaField } from "../resource-editor-form";
import { useResourceEditorLang } from "../resource-editor-language-context";

//------------------------------------------------------------------------------
// Creature Condition Editor Props
//------------------------------------------------------------------------------

type CreatureConditionEditorProps = {
  resource: CreatureCondition;
};

//------------------------------------------------------------------------------
// Create Creature Condition Editor
//------------------------------------------------------------------------------

export function createCreatureConditionEditor(form: Form<CreatureConditionFormData>) {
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
      placeholder: { en: "Describe the condition", it: "Descrivi la condizione" },
    },
    inputProps: { rows: 5 },
    translatable: true,
    useField: form.createUseField("description"),
  });

  //----------------------------------------------------------------------------
  // Creature Condition Editor
  //----------------------------------------------------------------------------

  return function CreatureConditionEditor({ resource }: CreatureConditionEditorProps) {
    const { lang } = useResourceEditorLang();

    return (
      <ResourceEditor resource={resource}>
        <DescriptionField defaultValue={resource.description[lang] ?? ""} />
      </ResourceEditor>
    );
  };
}
