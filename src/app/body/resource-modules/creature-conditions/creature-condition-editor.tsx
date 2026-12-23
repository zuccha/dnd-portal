import type { CreatureCondition } from "~/models/resources/creature-conditions/creature-condition";
import type { CreatureConditionFormData } from "~/models/resources/creature-conditions/creature-condition-form";
import type { Form } from "~/utils/form";
import { createResourceEditor } from "../resource-editor";
import { createNumberInputField } from "../resource-editor-form";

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
  // Maximum Level Field
  //----------------------------------------------------------------------------

  const MaxLevelField = createNumberInputField({
    i18nContext: { label: { en: "Maximum Level", it: "Livello massimo" } },
    inputProps: { min: 1 },
    useField: form.createUseField("max_level"),
  });

  //----------------------------------------------------------------------------
  // Creature Condition Editor
  //----------------------------------------------------------------------------

  return function CreatureConditionEditor({ resource }: CreatureConditionEditorProps) {
    return (
      <ResourceEditor resource={resource}>
        <MaxLevelField defaultValue={resource.max_level} />
      </ResourceEditor>
    );
  };
}
