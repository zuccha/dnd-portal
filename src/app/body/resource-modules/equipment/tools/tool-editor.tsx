import { HStack } from "@chakra-ui/react";
import { equipmentReferenceStore } from "~/models/resources/equipment/equipment-reference-store";
import type { Tool } from "~/models/resources/equipment/tools/tool";
import type { ToolFormData } from "~/models/resources/equipment/tools/tool-form";
import { toolModifierStore } from "~/models/resources/modifiers/equipment/tools/tool-modifier-store";
import { useCreatureAbilityOptions } from "~/models/types/creature-ability";
import { useToolTypeOptions } from "~/models/types/tool-type";
import type { Form } from "~/utils/form";
import {
  createResourceSearchField,
  createSelectEnumField,
  createTextareaField,
} from "../../resource-editor-form";
import { useResourceEditorLang } from "../../resource-editor-language-context";
import { createEquipmentEditor } from "../equipment-editor";
import { createEquipmentUsageEditor } from "../equipment-usage-editor";

//------------------------------------------------------------------------------
// Tool Editor
//------------------------------------------------------------------------------

export type ToolEditorProps = {
  resource: Tool;
  sourceId: string;
};

export function createToolEditor(form: Form<ToolFormData>) {
  //----------------------------------------------------------------------------
  // Equipment Editor
  //----------------------------------------------------------------------------

  const UsageEditor = createEquipmentUsageEditor(form);
  const EquipmentEditor = createEquipmentEditor(form, toolModifierStore);

  //------------------------------------------------------------------------------
  // Ability
  //------------------------------------------------------------------------------

  const AbilityField = createSelectEnumField({
    i18nContext: { label: { en: "Ability", it: "Caratteristica" } },
    useField: form.createUseField("ability"),
    useOptions: useCreatureAbilityOptions,
  });

  //----------------------------------------------------------------------------
  // Craft
  //----------------------------------------------------------------------------

  const CraftIdsField = createResourceSearchField({
    i18nContext: {
      label: { en: "Craft", it: "Creazioni" },
      placeholder: { en: "None", it: "Nessuna" },
    },
    useField: form.createUseField("craft_ids"),
    useOptions: equipmentReferenceStore.useResourceOptions,
  });

  //------------------------------------------------------------------------------
  // Type
  //------------------------------------------------------------------------------

  const TypeField = createSelectEnumField({
    i18nContext: { label: { en: "Type", it: "Tipo" } },
    useField: form.createUseField("type"),
    useOptions: useToolTypeOptions,
  });

  //----------------------------------------------------------------------------
  // Utilize
  //----------------------------------------------------------------------------

  const UtilizeField = createTextareaField({
    i18nContext: {
      label: { en: "Utilize", it: "Utilizzo" },
      placeholder: { en: "None", it: "Nessuno" },
    },
    inputProps: { rows: 5 },
    translatable: true,
    useField: form.createUseField("utilize"),
  });

  //----------------------------------------------------------------------------
  // Tool Editor
  //----------------------------------------------------------------------------

  return function ToolEditor({ sourceId, resource }: ToolEditorProps) {
    const { lang } = useResourceEditorLang();

    return (
      <EquipmentEditor resource={resource} sourceId={sourceId}>
        <HStack align="flex-start" gap={4}>
          <TypeField defaultValue={resource.type} />
          <AbilityField defaultValue={resource.ability} />
        </HStack>

        <UtilizeField defaultValue={resource.utilize[lang] ?? ""} />
        <CraftIdsField defaultValue={resource.craft_ids} sourceId={sourceId} />
        <UsageEditor resource={resource} />
      </EquipmentEditor>
    );
  };
}
