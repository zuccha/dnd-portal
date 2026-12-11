import type { CreatureCondition } from "~/models/resources/creature-conditions/creature-condition";
import type { CreatureConditionFormData } from "~/models/resources/creature-conditions/creature-condition-form";
import type { Form } from "~/utils/form";
import { createResourceEditor } from "../resource-editor";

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
  // Creature Condition Editor
  //----------------------------------------------------------------------------

  return function CreatureConditionEditor({ resource }: CreatureConditionEditorProps) {
    return <ResourceEditor resource={resource} />;
  };
}
