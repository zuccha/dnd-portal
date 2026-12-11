import type { Faction } from "~/models/resources/factions/faction";
import type { FactionFormData } from "~/models/resources/factions/faction-form";
import { useFactionTypeOptions } from "~/models/types/faction-type";
import type { Form } from "~/utils/form";
import { createResourceEditor } from "../resource-editor";
import { createSelectEnumField } from "../resource-editor-form";

//------------------------------------------------------------------------------
// Create Faction Editor
//------------------------------------------------------------------------------

export function createFactionEditor(form: Form<FactionFormData>) {
  //----------------------------------------------------------------------------
  // Resource Editor
  //----------------------------------------------------------------------------

  const ResourceEditor = createResourceEditor(form);

  //----------------------------------------------------------------------------
  // Type Field
  //----------------------------------------------------------------------------

  const TypeField = createSelectEnumField({
    i18nContext: { label: { en: "Type", it: "Tipo" } },
    useField: form.createUseField("type"),
    useOptions: useFactionTypeOptions,
  });

  //----------------------------------------------------------------------------
  // Faction Editor
  //----------------------------------------------------------------------------

  return function FactionEditor({ resource }: { resource: Faction }) {
    return (
      <ResourceEditor resource={resource}>
        <TypeField defaultValue={resource.type} />
      </ResourceEditor>
    );
  };
}
