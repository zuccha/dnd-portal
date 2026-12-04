import { HStack } from "@chakra-ui/react";
import type { Deity } from "~/models/resources/deities/deity";
import type { DeityFormData } from "~/models/resources/deities/deity-form";
import { deityDomainStore } from "~/models/resources/deity-domains/deity-domain-store";
import { useCreatureAlignmentOptions } from "~/models/types/creature-alignment";
import type { Form } from "~/utils/form";
import { createResourceEditor } from "../resource-editor";
import {
  createInputField,
  createSelectEnumField,
  createSingleResourceField,
  createTextareaField,
} from "../resource-editor-form";
import { useResourceEditorLang } from "../resource-editor-language-context";

//------------------------------------------------------------------------------
// Deity Editor Props
//------------------------------------------------------------------------------

type DeityEditorProps = {
  resource: Deity;
  sourceId: string;
};

//------------------------------------------------------------------------------
// Create Deity Editor
//------------------------------------------------------------------------------

export function createDeityEditor(form: Form<DeityFormData>) {
  //----------------------------------------------------------------------------
  // Resource Editor
  //----------------------------------------------------------------------------

  const ResourceEditor = createResourceEditor(form);

  //----------------------------------------------------------------------------
  // Epithet Field
  //----------------------------------------------------------------------------

  const EpithetField = createInputField({
    i18nContext: {
      label: { en: "Epithet", it: "Epiteto" },
      placeholder: { en: "E.g. God of the Sky", it: "Es. Dio del Cielo" },
    },
    translatable: true,
    useField: form.createUseField("epithet"),
  });

  //----------------------------------------------------------------------------
  // Alignment Field
  //----------------------------------------------------------------------------

  const AlignmentField = createSelectEnumField({
    i18nContext: { label: { en: "Alignment", it: "Allineamento" } },
    useField: form.createUseField("alignment"),
    useOptions: useCreatureAlignmentOptions,
  });

  //----------------------------------------------------------------------------
  // Domain Field
  //----------------------------------------------------------------------------

  const DomainField = createSingleResourceField({
    i18nContext: {
      label: { en: "Domain", it: "Dominio" },
      placeholder: { en: "Search domains", it: "Cerca domini" },
    },
    useField: form.createUseField("domain_id"),
    useOptions: useDeityDomainOptions,
  });

  //----------------------------------------------------------------------------
  // Description Field
  //----------------------------------------------------------------------------

  const DescriptionField = createTextareaField({
    i18nContext: {
      label: { en: "Description", it: "Descrizione" },
      placeholder: { en: "None", it: "Nessuna" },
    },
    inputProps: { rows: 12 },
    translatable: true,
    useField: form.createUseField("description"),
  });

  //----------------------------------------------------------------------------
  // Deity Editor
  //----------------------------------------------------------------------------

  return function DeityEditor({ resource, sourceId }: DeityEditorProps) {
    const { lang } = useResourceEditorLang();

    return (
      <ResourceEditor resource={resource}>
        <EpithetField defaultValue={resource.epithet[lang] ?? ""} />
        <HStack align="flex-start" gap={4} w="full">
          <AlignmentField defaultValue={resource.alignment} />
          <DomainField defaultValue={resource.domain_id} sourceId={sourceId} />
        </HStack>
        <DescriptionField defaultValue={resource.description[lang] ?? ""} />
      </ResourceEditor>
    );
  };
}

//------------------------------------------------------------------------------
// Deity Domain Options Hook
//------------------------------------------------------------------------------

const useDeityDomainOptions = deityDomainStore.useResourceOptions;
