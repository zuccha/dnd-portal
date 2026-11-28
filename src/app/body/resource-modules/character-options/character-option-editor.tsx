import { HStack } from "@chakra-ui/react";
import { characterOptionTypeStore } from "~/models/resources/character-option-types/character-option-type-store";
import type { CharacterOption } from "~/models/resources/character-options/character-option";
import type { CharacterOptionFormData } from "~/models/resources/character-options/character-option-form";
import {
  parseCharacterLevel,
  stringifyCharacterLevel,
  useCharacterLevelOptions,
} from "~/models/types/character-level";
import type { Form } from "~/utils/form";
import { createResourceEditor } from "../resource-editor";
import {
  createInputField,
  createNumberInputField,
  createSingleResourceField,
  createSelectField,
  createTextareaField,
} from "../resource-editor-form";
import { useResourceEditorLang } from "../resource-editor-language-context";

//------------------------------------------------------------------------------
// Character Option Type Options
//------------------------------------------------------------------------------

const useCharacterOptionTypeOptions = characterOptionTypeStore.useResourceOptions;

//------------------------------------------------------------------------------
// Create Character Option Editor
//------------------------------------------------------------------------------

export type CharacterOptionEditorProps = {
  resource: CharacterOption;
  sourceId: string;
};

export function createCharacterOptionEditor(form: Form<CharacterOptionFormData>) {
  //----------------------------------------------------------------------------
  // Resource Editor
  //----------------------------------------------------------------------------

  const ResourceEditor = createResourceEditor(form);

  //----------------------------------------------------------------------------
  // Character Option Type Id Field
  //----------------------------------------------------------------------------

  const useCharacterOptionTypeIdField = form.createUseField("character_option_type_id");

  //----------------------------------------------------------------------------
  // Description Field
  //----------------------------------------------------------------------------

  const DescriptionField = createTextareaField({
    i18nContext: {
      label: { en: "Description", it: "Descrizione" },
      placeholder: { en: "None", it: "Nessuna" },
    },
    inputProps: { rows: 5 },
    translatable: true,
    useField: form.createUseField("description"),
  });

  //----------------------------------------------------------------------------
  // Option Type Field
  //----------------------------------------------------------------------------

  const OptionTypeField = createSingleResourceField({
    i18nContext: {
      label: { en: "Type", it: "Tipo" },
      placeholder: { en: "Search types", it: "Cerca tipi" },
    },
    useField: useCharacterOptionTypeIdField,
    useOptions: useCharacterOptionTypeOptions,
  });

  //----------------------------------------------------------------------------
  // Minimum Class Level Field
  //----------------------------------------------------------------------------

  const MinimumClassLevelField = createSelectField({
    i18nContext: {
      label: { en: "Minimum Class Level", it: "Livello Minimo di Classe" },
    },
    inputProps: {
      parse: parseCharacterLevel,
      stringify: stringifyCharacterLevel,
    },
    useField: form.createUseField("minimum_class_level"),
    useOptions: useCharacterLevelOptions,
  });

  //----------------------------------------------------------------------------
  // Prerequisite Field
  //----------------------------------------------------------------------------

  const PrerequisiteField = createInputField({
    i18nContext: {
      label: { en: "Prerequisite", it: "Prerequisito" },
      placeholder: { en: "None", it: "Nessuno" },
    },
    translatable: true,
    useField: form.createUseField("prerequisite"),
  });

  //----------------------------------------------------------------------------
  // Cost Field
  //----------------------------------------------------------------------------

  const CostField = createNumberInputField({
    i18nContext: {
      label: { en: "Cost", it: "Costo" },
    },
    useField: form.createUseField("cost"),
  });

  //----------------------------------------------------------------------------
  // Character Option Editor
  //----------------------------------------------------------------------------

  return function CharacterOptionEditor({ resource, sourceId }: CharacterOptionEditorProps) {
    const { lang } = useResourceEditorLang();

    return (
      <ResourceEditor resource={resource}>
        <HStack align="flex-start" gap={4}>
          <OptionTypeField defaultValue={resource.character_option_type_id} sourceId={sourceId} />
          <CostField defaultValue={resource.cost ?? 0} />
          <MinimumClassLevelField defaultValue={resource.minimum_class_level} />
        </HStack>

        <PrerequisiteField defaultValue={resource.prerequisite[lang] ?? ""} />

        <DescriptionField defaultValue={resource.description[lang] ?? ""} />
      </ResourceEditor>
    );
  };
}
