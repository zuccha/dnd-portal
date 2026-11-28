import { HStack } from "@chakra-ui/react";
import type { CharacterOptionType } from "~/models/resources/character-option-types/character-option-type";
import type { CharacterOptionTypeFormData } from "~/models/resources/character-option-types/character-option-type-form";
import type { Form } from "~/utils/form";
import { createResourceEditor } from "../resource-editor";
import { createInputField } from "../resource-editor-form";
import { useResourceEditorLang } from "../resource-editor-language-context";

//------------------------------------------------------------------------------
// Create Character Option Type Editor
//------------------------------------------------------------------------------

export type CharacterOptionTypeEditorProps = {
  resource: CharacterOptionType;
};

export function createCharacterOptionTypeEditor(form: Form<CharacterOptionTypeFormData>) {
  //----------------------------------------------------------------------------
  // Resource Editor
  //----------------------------------------------------------------------------

  const ResourceEditor = createResourceEditor(form);

  //----------------------------------------------------------------------------
  // Currency Field
  //----------------------------------------------------------------------------

  const CurrencyField = createInputField({
    i18nContext: {
      label: { en: "Currency (Singular)", it: "Valuta (Singolare)" },
      placeholder: { en: "E.g. Sorcery Point", it: "Es. Punto Stregoneria" },
    },
    translatable: true,
    useField: form.createUseField("currency"),
  });

  //----------------------------------------------------------------------------
  // Currency Plural Field
  //----------------------------------------------------------------------------

  const CurrencyPluralField = createInputField({
    i18nContext: {
      label: { en: "Currency (Plural)", it: "Valuta (Plurale)" },
      placeholder: { en: "E.g. Sorcery Points", it: "Es. Punti Stregoneria" },
    },
    translatable: true,
    useField: form.createUseField("currency_plural"),
  });

  //----------------------------------------------------------------------------
  // Character Option Type Editor
  //----------------------------------------------------------------------------

  return function CharacterOptionTypeEditor({ resource }: CharacterOptionTypeEditorProps) {
    const { lang } = useResourceEditorLang();

    return (
      <ResourceEditor resource={resource}>
        <HStack gap={4} w="full">
          <CurrencyField defaultValue={resource.currency[lang] ?? ""} />
          <CurrencyPluralField defaultValue={resource.currency_plural[lang] ?? ""} />
        </HStack>
      </ResourceEditor>
    );
  };
}
