import { HStack } from "@chakra-ui/react";
import { useMemo } from "react";
import { validateBenefitList } from "~/models/character-sheets/validate-benefits";
import type { Species } from "~/models/resources/species/species";
import type { SpeciesFormData } from "~/models/resources/species/species-form";
import { useCreatureSizeOptions } from "~/models/types/creature-size";
import { useCreatureTypeOptions } from "~/models/types/creature-type";
import type { Form } from "~/utils/form";
import BenefitsEditor from "../benefits/benefits-editor";
import { createResourceEditor } from "../resource-editor";
import {
  createDistanceInputField,
  createMultipleSelectEnumField,
  createSelectEnumField,
} from "../resource-editor-form";

//------------------------------------------------------------------------------
// Create Species Editor
//------------------------------------------------------------------------------

export type SpeciesEditorProps = {
  resource: Species;
  sourceId: string;
};

export function createSpeciesEditor(form: Form<SpeciesFormData>) {
  //----------------------------------------------------------------------------
  // Resource Editor
  //----------------------------------------------------------------------------

  const ResourceEditor = createResourceEditor(form);

  //----------------------------------------------------------------------------
  // Benefits
  //----------------------------------------------------------------------------

  const useBenefits = form.createUseField("benefits", validateBenefitList);

  //----------------------------------------------------------------------------
  // Sizes
  //----------------------------------------------------------------------------

  const SizesField = createMultipleSelectEnumField({
    i18nContext: {
      label: { en: "Sizes", it: "Taglie" },
      placeholder: { en: "None", it: "Nessuna" },
    },
    useField: form.createUseField("sizes"),
    useOptions: useCreatureSizeOptions,
  });

  //----------------------------------------------------------------------------
  // Speed
  //----------------------------------------------------------------------------

  const SpeedField = createDistanceInputField({
    i18nContext: { label: { en: "Speed", it: "Velocità" } },
    inputProps: { min: 0 },
    useField: form.createUseField("speed"),
  });

  //----------------------------------------------------------------------------
  // Type
  //----------------------------------------------------------------------------

  const TypeField = createSelectEnumField({
    i18nContext: {
      label: { en: "Type", it: "Tipo" },
    },
    useField: form.createUseField("type"),
    useOptions: useCreatureTypeOptions,
  });

  //----------------------------------------------------------------------------
  // Species Editor
  //----------------------------------------------------------------------------

  return function SpeciesEditor({ resource }: SpeciesEditorProps) {
    const initialBenefits = useMemo(
      () => ({ benefits: resource.benefits, choices: resource.choices }),
      [resource.benefits, resource.choices],
    );
    const benefits = useBenefits(initialBenefits);
    return (
      <ResourceEditor resource={resource}>
        <HStack align="flex-start" gap={4}>
          <TypeField defaultValue={resource.type} />
          <SizesField defaultValue={resource.sizes} />
          <SpeedField defaultValue={resource.speed} />
        </HStack>
        <ResourceEditor.Description resource={resource} />
        <BenefitsEditor
          error={benefits.error}
          onChange={benefits.onValueChange}
          value={benefits.value}
        />
      </ResourceEditor>
    );
  };
}
