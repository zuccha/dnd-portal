import type { CreatureCondition } from "~/models/resources/creature-conditions/creature-condition";
import { creatureConditionForm } from "~/models/resources/creature-conditions/creature-condition-form";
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
// Creature Condition Editor
//------------------------------------------------------------------------------

export default function CreatureConditionEditor({ resource }: CreatureConditionEditorProps) {
  const { lang } = useResourceEditorLang();
  return (
    <ResourceEditor resource={resource}>
      <DescriptionField defaultValue={resource.description[lang] ?? ""} />
    </ResourceEditor>
  );
}

//------------------------------------------------------------------------------
// Resource Editor
//------------------------------------------------------------------------------

const ResourceEditor = createResourceEditor(creatureConditionForm);

//------------------------------------------------------------------------------
// Description Field
//------------------------------------------------------------------------------

const DescriptionField = createTextareaField({
  i18nContext: {
    label: { en: "Description", it: "Descrizione" },
    placeholder: { en: "Describe the condition", it: "Descrivi la condizione" },
  },
  inputProps: { rows: 5 },
  translatable: true,
  useField: creatureConditionForm.createUseField("description"),
});
