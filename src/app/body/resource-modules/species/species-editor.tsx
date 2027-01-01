import { HStack } from "@chakra-ui/react";
import { useCallback } from "react";
import { validateReplacementRules } from "~/models/character-sheets/choices/replacements";
import { validateBenefitList } from "~/models/character-sheets/validate-benefits";
import type { Species } from "~/models/resources/species/species";
import type { SpeciesFormData } from "~/models/resources/species/species-form";
import { useCreatureSizeOptions } from "~/models/types/creature-size";
import { useCreatureTypeOptions } from "~/models/types/creature-type";
import type { Form } from "~/utils/form";
import BenefitsEditor from "../benefits/benefits-editor";
import ChoicesEditor from "../benefits/choices-editor";
import CountersEditor from "../benefits/counters-editor";
import ReplacementRulesEditor from "../benefits/replacement-rules-editor";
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

  const useChoices = form.createUseField("choices");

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
    const validateRules = useCallback(
      (rules: typeof resource.replacement_rules) => validateReplacementRules(rules, choices.value),
      [choices.value],
    );
    const rules = form.useField("replacement_rules", resource.replacement_rules, validateRules);
    const counters = form.useField("counters", resource.counters);
    const validate = useCallback(
      (benefits: typeof resource.benefits) =>
        validateBenefitList({ benefits, choices: choices.value, counters: counters.value }),
      [choices.value, counters.value],
    );
    const benefits = form.useField("benefits", resource.benefits, validate);
    return (
      <ResourceEditor resource={resource}>
        <HStack align="flex-start" gap={4}>
          <TypeField defaultValue={resource.type} />
          <SizesField defaultValue={resource.sizes} />
          <SpeedField defaultValue={resource.speed} />
        </HStack>
        <ResourceEditor.Description resource={resource} />
        <ChoicesEditor value={choices.value} onChange={choices.onValueChange} />
        <ReplacementRulesEditor
          choices={choices.value}
          value={rules.value}
          onChange={rules.onValueChange}
        />
        <CountersEditor
          benefits={benefits.value}
          choices={choices.value}
          onBenefitsChange={benefits.onValueChange}
          onChange={counters.onValueChange}
          value={counters.value}
        />
        <BenefitsEditor
          counters={counters.value}
          choices={choices.value}
          onChange={benefits.onValueChange}
          value={benefits.value}
        />
      </ResourceEditor>
    );
  };
}
