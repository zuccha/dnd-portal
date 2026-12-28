import { HStack } from "@chakra-ui/react";
import { validChoice } from "~/models/character-sheets/choices/references";
import { validateBenefits } from "~/models/character-sheets/validate-benefits";
import type { Species } from "~/models/resources/species/species";
import type { SpeciesFormData } from "~/models/resources/species/species-form";
import { useCreatureSizeOptions } from "~/models/types/creature-size";
import { useCreatureTypeOptions } from "~/models/types/creature-type";
import type { Form } from "~/utils/form";
import BenefitsEditor from "../benefits/benefits-editor";
import ChoicesEditor from "../benefits/choices-editor";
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

  const useBenefits = form.createUseField("benefits", (value) =>
    validateBenefits(value, form.getData().choices),
  );

  //------------------------------------------------------------------------------
  // Choices
  //------------------------------------------------------------------------------
  const useChoices = form.createUseField("choices", (value) =>
    value.every((c, i) => validChoice(c, value.slice(0, i))) ? undefined : "invalid_choice",
  );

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
    const choices = useChoices(resource.choices);
    const benefits = useBenefits(resource.benefits);
    return (
      <ResourceEditor resource={resource}>
        <HStack align="flex-start" gap={4}>
          <TypeField defaultValue={resource.type} />
          <SizesField defaultValue={resource.sizes} />
          <SpeedField defaultValue={resource.speed} />
        </HStack>
        <ResourceEditor.Description resource={resource} />
        <ChoicesEditor
          value={choices.value}
          onChange={(next) => {
            choices.onValueChange(next);
            benefits.onValueChange(benefits.value);
          }}
        />
        <BenefitsEditor
          choices={choices.value}
          error={benefits.error}
          onChange={benefits.onValueChange}
          value={benefits.value}
        />
      </ResourceEditor>
    );
  };
}
