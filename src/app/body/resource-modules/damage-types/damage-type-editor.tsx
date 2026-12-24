import type { DamageType } from "~/models/resources/damage-types/damage-type";
import type { DamageTypeFormData } from "~/models/resources/damage-types/damage-type-form";
import type { Form } from "~/utils/form";
import { createResourceEditor } from "../resource-editor";

//------------------------------------------------------------------------------
// Damage Type Editor Props
//------------------------------------------------------------------------------

type DamageTypeEditorProps = { resource: DamageType };

//------------------------------------------------------------------------------
// Create Damage Type Editor
//------------------------------------------------------------------------------

export function createDamageTypeEditor(form: Form<DamageTypeFormData>) {
  const ResourceEditor = createResourceEditor(form);
  return function DamageTypeEditor({ resource }: DamageTypeEditorProps) {
    return <ResourceEditor resource={resource} />;
  };
}
