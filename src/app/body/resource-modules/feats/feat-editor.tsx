import { HStack } from "@chakra-ui/react";
import { useCallback } from "react";
import useBooleanOptions from "~/hooks/use-boolean-options";
import { validateReplacementRules } from "~/models/character-sheets/choices/replacements";
import { validateBenefitList } from "~/models/character-sheets/validate-benefits";
import type { Feat } from "~/models/resources/feats/feat";
import type { FeatFormData } from "~/models/resources/feats/feat-form";
import {
  parseCharacterLevel,
  stringifyCharacterLevel,
  useCharacterLevelOptions,
} from "~/models/types/character-level";
import { useFeatCategoryOptions } from "~/models/types/feat-category";
import type { Form } from "~/utils/form";
import BenefitsEditor from "../benefits/benefits-editor";
import ChoicesEditor from "../benefits/choices-editor";
import CountersEditor from "../benefits/counters-editor";
import ReplacementRulesEditor from "../benefits/replacement-rules-editor";
import { createResourceEditor } from "../resource-editor";
import {
  createInputField,
  createSelectEnumField,
  createSelectField,
} from "../resource-editor-form";
import { useResourceEditorLang } from "../resource-editor-language-context";

//------------------------------------------------------------------------------
// Create Feat Editor
//------------------------------------------------------------------------------

export type FeatEditorProps = {
  resource: Feat;
  sourceId: string;
};

export function createFeatEditor(form: Form<FeatFormData>) {
  //----------------------------------------------------------------------------
  // Resource Editor
  //----------------------------------------------------------------------------

  const ResourceEditor = createResourceEditor(form);

  //----------------------------------------------------------------------------
  // Repeatable
  //----------------------------------------------------------------------------

  const repeatableOptionsI18nContext = {
    false: { en: "Not Repeatable", it: "Non Ripetibile" },
    true: { en: "Repeatable", it: "Ripetibile" },
  };

  const IsRepeatableField = createSelectField({
    i18nContext: { label: { en: "Repeatable", it: "Ripetibile" } },
    inputProps: {
      parse: (value) => value === "true",
      stringify: (value) => `${value}`,
    },
    useField: form.createUseField("is_repeatable"),
    useOptions: () => useBooleanOptions(repeatableOptionsI18nContext),
  });

  //----------------------------------------------------------------------------
  // Category
  //----------------------------------------------------------------------------

  const CategoryField = createSelectEnumField({
    i18nContext: {
      label: { en: "Category", it: "Categoria" },
    },
    useField: form.createUseField("category"),
    useOptions: useFeatCategoryOptions,
  });

  //----------------------------------------------------------------------------
  // Min Level
  //----------------------------------------------------------------------------

  const MinLevelField = createSelectField({
    i18nContext: {
      label: { en: "Min. Lvl.", it: "Lvl. Min." },
    },
    inputProps: {
      parse: parseCharacterLevel,
      stringify: stringifyCharacterLevel,
    },
    useField: form.createUseField("minimum_level"),
    useOptions: useCharacterLevelOptions,
  });

  //----------------------------------------------------------------------------
  // Prerequisite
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
  // Benefits
  //----------------------------------------------------------------------------

  const useChoices = form.createUseField("choices");

  //----------------------------------------------------------------------------
  // Feat Editor
  //----------------------------------------------------------------------------

  return function FeatEditor({ resource }: FeatEditorProps) {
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
    const { lang } = useResourceEditorLang();

    return (
      <ResourceEditor resource={resource}>
        <HStack align="flex-start" gap={4} w="full">
          <CategoryField defaultValue={resource.category} flex={1} />
          <IsRepeatableField defaultValue={resource.is_repeatable} flex={1} />
        </HStack>

        <HStack align="flex-start" gap={4}>
          <MinLevelField defaultValue={resource.minimum_level} w="5em" />
          <PrerequisiteField defaultValue={resource.prerequisite[lang] ?? ""} />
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
