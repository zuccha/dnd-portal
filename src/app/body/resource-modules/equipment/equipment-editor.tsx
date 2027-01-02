import { HStack } from "@chakra-ui/react";
import { useCallback, useState, type ReactNode } from "react";
import useBooleanOptions from "~/hooks/use-boolean-options";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { validateReplacementRules } from "~/models/character-sheets/choices/replacements";
import {
  equipmentSelfReferences,
  validateBenefitList,
} from "~/models/character-sheets/validate-benefits";
import type { Equipment } from "~/models/resources/equipment/equipment";
import type { EquipmentFormData } from "~/models/resources/equipment/equipment-form";
import type { ResourceOption } from "~/models/resources/resource";
import { useEquipmentRarityOptions } from "~/models/types/equipment-rarity";
import Field from "~/ui/field";
import NumberInput from "~/ui/number-input";
import Select from "~/ui/select";
import WeightInput from "~/ui/weight-input";
import type { Form } from "~/utils/form";
import BenefitsEditor from "../benefits/benefits-editor";
import ChoicesEditor from "../benefits/choices-editor";
import CountersEditor from "../benefits/counters-editor";
import ReplacementRulesEditor from "../benefits/replacement-rules-editor";
import { createResourceEditor } from "../resource-editor";
import {
  createInputField,
  createNullableCostInputField,
  createNullableWeightInputField,
  createNumberInputField,
  createResourceSearchField,
  createSelectEnumField,
  createSelectField,
} from "../resource-editor-form";
import { useResourceEditorLang } from "../resource-editor-language-context";

//------------------------------------------------------------------------------
// Create Equipment Editor
//------------------------------------------------------------------------------

export type EquipmentEditorProps = {
  children?: ReactNode;
  resource: Equipment;
  sourceId: string;
};

export function createEquipmentEditor<E extends EquipmentFormData>(
  form: Form<E>,
  modifierStore: { useResourceOptions: (sourceId: string) => ResourceOption[] },
) {
  //----------------------------------------------------------------------------
  // Resource Editor
  //----------------------------------------------------------------------------

  const ResourceEditor = createResourceEditor(form);

  //----------------------------------------------------------------------------
  // Modifiers
  //----------------------------------------------------------------------------

  const ModifiersField = createResourceSearchField({
    i18nContext: {
      label: { en: "Supported Modifiers", it: "Modificatori Supportati" },
      placeholder: { en: "Search modifier", it: "Cerca modificatore" },
    },
    useField: form.createUseField("modifier_ids"),
    useOptions: modifierStore.useResourceOptions,
  });

  //----------------------------------------------------------------------------
  // Cost
  //----------------------------------------------------------------------------

  const CostField = createNullableCostInputField({
    i18nContext: { label: { en: "Cost", it: "Costo" } },
    useField: form.createUseField("cost"),
  });

  //----------------------------------------------------------------------------
  // Magic
  //----------------------------------------------------------------------------

  const magicFieldBooleanOptionsI18nContext = {
    false: { en: "Non Magic", it: "Non Magico" },
    true: { en: "Magic", it: "Magico" },
  };

  const useMagicField = form.createUseField("is_magic");

  const MagicField = createSelectField({
    i18nContext: { label: { en: "Magic", it: "Magico" } },
    inputProps: {
      parse: (value) => value === "true",
      stringify: (value) => `${value}`,
    },
    useField: useMagicField,
    useOptions: () => useBooleanOptions(magicFieldBooleanOptionsI18nContext),
  });

  //----------------------------------------------------------------------------
  // Attunement
  //----------------------------------------------------------------------------

  const useRequiredAttunementSlotsField = form.createUseField("required_attunement_slots");

  const RequiredAttunementSlotsField = createNumberInputField({
    i18nContext: {
      label: { en: "Attunement Slots", it: "Slot Sintonia" },
    },
    inputProps: { min: 0 },
    useField: useRequiredAttunementSlotsField,
  });

  const AttunementNotesField = createInputField({
    i18nContext: {
      label: { en: "Attunement Notes", it: "Note Sintonia" },
      placeholder: { en: "None", it: "Nessuna" },
    },
    translatable: true,
    useField: form.createUseField("attunement_notes"),
  });

  //----------------------------------------------------------------------------
  // Rarity
  //----------------------------------------------------------------------------

  const RarityField = createSelectEnumField({
    i18nContext: { label: { en: "Rarity", it: "Rarità" } },
    useField: form.createUseField("rarity"),
    useOptions: useEquipmentRarityOptions,
  });

  //----------------------------------------------------------------------------
  // Weight
  //----------------------------------------------------------------------------

  const WeightField = createNullableWeightInputField({
    i18nContext: { label: { en: "Weight", it: "Peso" } },
    useField: form.createUseField("weight"),
  });

  //----------------------------------------------------------------------------
  // Container
  //----------------------------------------------------------------------------

  const useContainerField = form.createUseField("container");

  function ContainerField({ defaultValue }: { defaultValue: Equipment["container"] }) {
    const { disabled, value, onValueChange } = useContainerField(defaultValue);
    const { t } = useI18nLangContext(containerLabels);
    const [draft, setDraft] = useState<NonNullable<Equipment["container"]>>({
      capacity: "unspecified",
      weight_multiplier: 1,
    });
    const [lastCapacity, setLastCapacity] = useState(1000);
    const container = value ?? draft;
    const mode = typeof container.capacity === "number" ? "specified" : container.capacity;

    return (
      <HStack align="flex-start" gap={4} w="full">
        <Field flex={1} label={t("capacity")}>
          <Select.Enum<"none" | "specified" | "unspecified" | "unlimited">
            aria-label={t("capacity")}
            disabled={disabled}
            options={[
              { label: t("none"), value: "none" },
              { label: t("unspecified"), value: "unspecified" },
              { label: t("unlimited"), value: "unlimited" },
              { label: t("specified"), value: "specified" },
            ]}
            value={value ? mode : "none"}
            onValueChange={(next) => {
              if (next === "none") {
                setDraft(container);
                onValueChange(null);
                return;
              }
              if (typeof container.capacity === "number") setLastCapacity(container.capacity);
              const capacity =
                next === "specified"
                  ? typeof container.capacity === "number"
                    ? container.capacity
                    : lastCapacity
                  : next;
              onValueChange({ ...container, capacity });
            }}
          />
        </Field>
        {typeof container.capacity === "number" && (
          <Field
            flex={1}
            label={t("limit")}
            error={value && container.capacity <= 0 ? t("positive") : undefined}
          >
            <WeightInput
              disabled={disabled || !value}
              value={container.capacity}
              onValueChange={(capacity) => {
                if (value) onValueChange({ ...value, capacity });
              }}
            />
          </Field>
        )}
        <Field flex={1} label={t("multiplier")}>
          <NumberInput
            disabled={disabled || !value}
            value={container.weight_multiplier}
            step={0.1}
            onValueChange={(weight_multiplier) => {
              if (value) onValueChange({ ...value, weight_multiplier });
            }}
          />
        </Field>
      </HStack>
    );
  }

  //----------------------------------------------------------------------------
  // Benefits
  //----------------------------------------------------------------------------

  const useChoices = form.createUseField("choices");

  //----------------------------------------------------------------------------
  // Equipment Editor
  //----------------------------------------------------------------------------

  return function EquipmentEditor({ children, resource, sourceId }: EquipmentEditorProps) {
    const choices = useChoices(resource.choices);
    const validateRules = useCallback(
      (rules: typeof resource.replacement_rules) => validateReplacementRules(rules, choices.value),
      [choices.value],
    );
    const rules = form.useField("replacement_rules", resource.replacement_rules, validateRules);
    const counters = form.useField("counters", resource.counters);
    const validate = useCallback(
      (benefits: typeof resource.benefits) =>
        validateBenefitList(
          { benefits, choices: choices.value, counters: counters.value },
          equipmentSelfReferences,
        ),
      [choices.value, counters.value],
    );
    const benefits = form.useField("benefits", resource.benefits, validate);
    const { lang } = useResourceEditorLang();
    const { value: magic } = useMagicField(resource.is_magic);
    const { value: requiredAttunementSlots } = useRequiredAttunementSlotsField(
      resource.required_attunement_slots,
    );

    return (
      <ResourceEditor resource={resource}>
        <HStack align="flex-start" gap={4}>
          <WeightField defaultValue={resource.weight} />
          <CostField defaultValue={resource.cost} />
          <MagicField defaultValue={resource.is_magic} />
        </HStack>

        <HStack align="flex-start" gap={4} hidden={!magic}>
          <RarityField defaultValue={resource.rarity} />
          <RequiredAttunementSlotsField defaultValue={resource.required_attunement_slots} />
        </HStack>

        <AttunementNotesField
          defaultValue={resource.attunement_notes[lang] ?? ""}
          hidden={!magic || requiredAttunementSlots <= 0}
          w="full"
        />

        <ContainerField defaultValue={resource.container} />

        {children}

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
          references={equipmentSelfReferences}
          value={counters.value}
        />
        <BenefitsEditor
          allowSelf={resource.kind === "weapon"}
          counters={counters.value}
          references={equipmentSelfReferences}
          choices={choices.value}
          onChange={benefits.onValueChange}
          value={benefits.value}
        />
        <ModifiersField defaultValue={resource.modifier_ids} sourceId={sourceId} w="full" />
      </ResourceEditor>
    );
  };
}

//------------------------------------------------------------------------------
// Container Labels
//------------------------------------------------------------------------------

const containerLabels = {
  capacity: { en: "Carrying Capacity", it: "Capacità di Carico" },
  limit: { en: "Weight Limit", it: "Peso Massimo" },
  multiplier: { en: "Weight Multiplier", it: "Moltiplicatore del Peso" },
  none: { en: "None", it: "Nessuna" },
  positive: { en: "Enter a positive weight.", it: "Inserisci un peso positivo." },
  specified: { en: "Specified", it: "Specificata" },
  unlimited: { en: "Unlimited", it: "Illimitata" },
  unspecified: { en: "Unspecified", it: "Non specificata" },
};
