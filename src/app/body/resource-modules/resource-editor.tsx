import { HStack, VStack } from "@chakra-ui/react";
import { Children, isValidElement, type ReactNode } from "react";
import type { Resource } from "~/models/resources/resource";
import type { ResourceFormData } from "~/models/resources/resource-form";
import { useResourceVisibilityOptions } from "~/models/types/resource-visibility";
import type { Form } from "~/utils/form";
import {
  createInputField,
  createNumberInputField,
  createSelectEnumField,
  createTextareaField,
} from "./resource-editor-form";
import { useResourceEditorLang } from "./resource-editor-language-context";
import ResourceImageUrlsEditor from "./resource-image-urls-editor";

//------------------------------------------------------------------------------
// Create Resource Editor
//------------------------------------------------------------------------------

export type ResourceEditorProps = {
  children?: ReactNode;
  resource: Resource;
};

export function createResourceEditor<D extends ResourceFormData>(form: Form<D>) {
  //------------------------------------------------------------------------------
  // Description Field
  //------------------------------------------------------------------------------

  const DescriptionField = createTextareaField({
    i18nContext: {
      label: { en: "Description", it: "Descrizione" },
      placeholder: { en: "None", it: "Nessuna" },
    },
    inputProps: { rows: 5 },
    translatable: true,
    useField: form.createUseField("description"),
  });

  //------------------------------------------------------------------------------
  // Description
  //------------------------------------------------------------------------------

  function Description({ resource }: Pick<ResourceEditorProps, "resource">) {
    const { lang } = useResourceEditorLang();
    return <DescriptionField defaultValue={resource.description[lang] ?? ""} />;
  }

  //------------------------------------------------------------------------------
  // Display Name Field
  //------------------------------------------------------------------------------

  const DisplayNameField = createInputField({
    i18nContext: {
      label: { en: "Display Name", it: "Nome Visualizzato" },
      placeholder: { en: "Use name", it: "Usa nome" },
    },
    translatable: true,
    useField: form.createUseField("display_name"),
  });

  //------------------------------------------------------------------------------
  // Image URLs Field
  //------------------------------------------------------------------------------

  const useImageUrlsField = form.createUseField("image_urls");

  function ImageUrlsField({ defaultValue }: { defaultValue: string[] }) {
    const { disabled, error, onValueChange, value } = useImageUrlsField(defaultValue);
    return (
      <ResourceImageUrlsEditor
        disabled={disabled}
        error={error}
        onValueChange={onValueChange}
        value={value}
      />
    );
  }

  //----------------------------------------------------------------------------
  // Name Field
  //----------------------------------------------------------------------------

  const NameField = createInputField({
    i18nContext: {
      label: {
        en: "Name",
        it: "Nome",
      },
      placeholder: {
        en: "None",
        it: "Nessuno",
      },
    },
    translatable: true,
    useField: form.createUseField("name"),
  });

  //----------------------------------------------------------------------------
  // Page Field
  //----------------------------------------------------------------------------

  const PageField = createNumberInputField({
    i18nContext: {
      label: {
        en: "Page",
        it: "Pagina",
      },
    },
    translatable: true,
    useField: form.createUseField("page"),
  });

  //----------------------------------------------------------------------------
  // Visibility Field Field
  //----------------------------------------------------------------------------

  const VisibilityField = createSelectEnumField({
    i18nContext: {
      label: {
        en: "Visibility",
        it: "Visibilità",
      },
    },
    useField: form.createUseField("visibility"),
    useOptions: useResourceVisibilityOptions,
  });

  //----------------------------------------------------------------------------
  // Resource Editor
  //----------------------------------------------------------------------------

  function ResourceEditor({ children, resource }: ResourceEditorProps) {
    const { lang } = useResourceEditorLang();
    const hasDescriptionSlot = Children.toArray(children).some(
      (child) => isValidElement(child) && child.type === Description,
    );

    return (
      <VStack align="stretch" gap={4}>
        <HStack align="flex-start" gap={4}>
          <NameField defaultValue={resource.name[lang] ?? ""} />
          <PageField defaultValue={resource.page?.[lang] ?? 0} maxW="6em" />
          <VisibilityField defaultValue={resource.visibility} maxW="10em" />
        </HStack>

        <DisplayNameField defaultValue={resource.display_name[lang] ?? ""} />

        <ImageUrlsField defaultValue={resource.image_urls} />

        {children}

        {!hasDescriptionSlot && <Description resource={resource} />}
      </VStack>
    );
  }

  ResourceEditor.Description = Description;

  return ResourceEditor;
}
