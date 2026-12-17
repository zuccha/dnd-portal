import { HStack, Input, Span, Text, VStack } from "@chakra-ui/react";
import { PlusIcon, XIcon } from "lucide-react";
import { Children, isValidElement, type ReactNode } from "react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { Resource } from "~/models/resources/resource";
import type { ResourceFormData } from "~/models/resources/resource-form";
import { useResourceVisibilityOptions } from "~/models/types/resource-visibility";
import Field from "~/ui/field";
import IconButton from "~/ui/icon-button";
import type { Form } from "~/utils/form";
import {
  createInputField,
  createNumberInputField,
  createSelectEnumField,
  createTextareaField,
} from "./resource-editor-form";
import { useResourceEditorLang } from "./resource-editor-language-context";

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
    const { t } = useI18nLangContext({
      add: {
        en: "Add image",
        it: "Aggiungi immagine",
      },
      empty: {
        en: "No image URLs specified.",
        it: "Nessun URL immagine specificato.",
      },
      label: {
        en: "Image URLs",
        it: "URL delle Immagini",
      },
      remove: {
        en: "Remove image",
        it: "Rimuovi immagine",
      },
      url: {
        en: "Image URL",
        it: "URL dell'immagine",
      },
    });

    return (
      <Field
        error={error ? t(error) : undefined}
        label={
          <HStack position="relative" w="full">
            <Span pr={8}>{t("label")}</Span>
            <IconButton
              Icon={PlusIcon}
              aria-label={t("add")}
              disabled={disabled}
              label={t("add")}
              onClick={() => onValueChange([...value, ""])}
              position="absolute"
              right={0}
              size="2xs"
              top="50%"
              transform="translateY(-50%)"
              type="button"
              variant="ghost"
            />
          </HStack>
        }
      >
        {value.length === 0 && (
          <Text color="fg.muted" fontSize="sm">
            {t("empty")}
          </Text>
        )}
        {value.map((url, index) => (
          <HStack key={index} w="full">
            <Input
              aria-label={t("url")}
              disabled={disabled}
              onChange={(event) => {
                const next = [...value];
                next[index] = event.currentTarget.value;
                onValueChange(next);
              }}
              placeholder="https://..."
              value={url}
            />
            <IconButton
              Icon={XIcon}
              aria-label={t("remove")}
              disabled={disabled}
              label={t("remove")}
              onClick={() => onValueChange(value.filter((_, row) => row !== index))}
              size="sm"
              type="button"
              variant="ghost"
            />
          </HStack>
        ))}
      </Field>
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
