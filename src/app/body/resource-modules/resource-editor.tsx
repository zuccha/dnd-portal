import { HStack, VStack } from "@chakra-ui/react";
import { Children, isValidElement, type ReactNode } from "react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { translate } from "~/i18n/i18n-string";
import { useActiveSourceReferenceResources, useVariantIndex } from "~/models/catalogue/catalogue";
import { resourceNameI18nContext } from "~/models/resources/resource";
import type { Resource } from "~/models/resources/resource";
import type { ResourceFormData } from "~/models/resources/resource-form";
import { excludedParents } from "~/models/resources/resource-variants";
import { useResourceVisibilityOptions } from "~/models/types/resource-visibility";
import Field from "~/ui/field";
import Switch from "~/ui/switch";
import type { Form } from "~/utils/form";
import {
  createInputField,
  createNumberInputField,
  createSelectEnumField,
  createTextareaField,
} from "./resource-editor-form";
import { useResourceEditorLang } from "./resource-editor-language-context";
import ResourceImageUrlsEditor from "./resource-image-urls-editor";
import ResourceSearch from "./resource-search";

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
  // Variant Fields
  //----------------------------------------------------------------------------

  const useParent = form.createUseField("parent_id");
  const useAbstract = form.createUseField("is_abstract");

  function VariantFields({ resource }: Pick<ResourceEditorProps, "resource">) {
    const { lang } = useResourceEditorLang();
    const { t } = useI18nLangContext({
      ...resourceNameI18nContext,
      abstract: { en: "Abstract", it: "Astratta" },
      parent: { en: "Variant of", it: "Variante di" },
    });
    const parent = useParent(resource.parent_id);
    const abstract = useAbstract(resource.is_abstract);
    const resources = useActiveSourceReferenceResources();
    const variants = useVariantIndex(resource.kind);
    const excluded = excludedParents(resource.id, variants);
    const options = resources
      .filter((r) => r.kind === resource.kind && !excluded.has(r.id))
      .map(({ id, kind, name }) => ({
        kind,
        label: translate(name, lang) || t("name.missing"),
        name,
        value: id,
      }))
      .sort((a, b) => a.label.localeCompare(b.label, lang));

    return (
      <HStack align="flex-start" gap={4}>
        <DisplayNameField defaultValue={resource.display_name[lang] ?? ""} flex={1} minW={0} />
        <Field label={t("parent")} flex={1} minW={0}>
          <ResourceSearch
            disabled={parent.disabled}
            onValueChange={(ids) => parent.onValueChange(ids[0] ?? null)}
            options={options}
            single
            value={parent.value ? [parent.value] : []}
            withinDialog
          />
        </Field>
        <Field label={t("abstract")} w="auto">
          <Switch
            aria-label={t("abstract")}
            cursor="pointer"
            disabled={abstract.disabled}
            h={9}
            onValueChange={abstract.onValueChange}
            size="lg"
            value={abstract.value}
          />
        </Field>
      </HStack>
    );
  }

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

        <VariantFields resource={resource} />

        <ImageUrlsField defaultValue={resource.image_urls} />

        {children}

        {!hasDescriptionSlot && <Description resource={resource} />}
      </VStack>
    );
  }

  ResourceEditor.Description = Description;

  return ResourceEditor;
}
