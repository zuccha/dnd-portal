import { HStack, type StackProps } from "@chakra-ui/react";
import { useCallback, useMemo, useRef, useState } from "react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { translate, type I18nString } from "~/i18n/i18n-string";
import { useActiveSourceReferenceResources } from "~/models/catalogue/catalogue";
import type { EquipmentBundle } from "~/models/other/equipment-bundle";
import type { LanguageEntry } from "~/models/other/language-entries";
import type { FeatureEntry } from "~/models/resources/features/feature-entry";
import {
  resourceNameI18nContext,
  type Resource,
  type ResourceOption,
} from "~/models/resources/resource";
import { serializeResourceLink } from "~/models/resources/resource-link";
import {
  type CreatureLanguageMode,
  useCreatureLanguageModeOptions,
} from "~/models/types/creature-language-mode";
import Checkbox from "~/ui/checkbox";
import CostInput from "~/ui/cost-input";
import DistanceInput from "~/ui/distance-input";
import Field, { type FieldProps } from "~/ui/field";
import Input from "~/ui/input";
import NumberInput from "~/ui/number-input";
import RichTextTextareaField from "~/ui/rich-text-textarea-field";
import Select, { type SelectOption } from "~/ui/select";
import SpeedInput from "~/ui/speed-input";
import Switch from "~/ui/switch";
import TimeInput from "~/ui/time-input";
import WeightInput from "~/ui/weight-input";
import type { FieldBag } from "~/utils/form";
import EquipmentBundleEditor from "./equipment-bundle-editor";
import FeatureEntriesEditor from "./feature-entries-editor";
import { useResourceEditorLang } from "./resource-editor-language-context";
import ResourceLinkSearchDialog from "./resource-link-search-dialog";
import ResourceSearch from "./resource-search";

//------------------------------------------------------------------------------
// Common Types
//------------------------------------------------------------------------------

type Props<T> = Omit<FieldProps, "defaultValue"> & { defaultValue: T };

type I18nFieldContext<T extends string> = Record<T, I18nString>;

//------------------------------------------------------------------------------
// Create Single Resource Field
//------------------------------------------------------------------------------

type SingleResourceFieldProps = Omit<StackProps, "defaultValue"> & {
  defaultValue: string | null;
  disabled?: boolean;
  sourceId: string;
};

export function createSingleResourceField({
  i18nContext,
  useOptions,
  useField,
}: {
  i18nContext: I18nFieldContext<"label" | "placeholder">;
  useOptions: (sourceId: string) => ResourceOption[];
  useField: (defaultValue: string | null) => FieldBag<string, string | null>;
}) {
  function SingleResourceField({ sourceId, defaultValue, ...rest }: SingleResourceFieldProps) {
    const options = useOptions(sourceId);
    const { lang } = useResourceEditorLang();
    const { error, disabled, onValueChange, value } = useField(defaultValue);
    const { t } = useI18nLangContext({ ...resourceNameI18nContext, ...i18nContext });
    const message = error ? t(error) : undefined;
    const localizedOptions = useMemo(
      () =>
        options.map((option) => {
          const label = translate(option.name, lang) || t("name.missing");
          return { ...option, label };
        }),
      [lang, options, t],
    );

    return (
      <Field error={message} label={t("label")} {...rest}>
        <ResourceSearch
          disabled={disabled || rest.disabled}
          onValueChange={(ids) => onValueChange(ids[0] ?? null)}
          options={localizedOptions}
          single
          value={value ? [value] : []}
          withinDialog
        />
      </Field>
    );
  }

  return SingleResourceField;
}

//------------------------------------------------------------------------------
// Create Conditional Number Input Field
//------------------------------------------------------------------------------

export type ConditionalNumberInputFieldProps = Props<number> & {
  defaultConditionalValue: boolean;
};

export function createConditionalNumberInputField({
  i18nContext,
  i18nContextExtra,
  inputProps,
  translatable,
  useConditionalField,
  useField,
}: {
  i18nContext: I18nFieldContext<"label">;
  i18nContextExtra?: Record<string, I18nString>;
  inputProps?: { max?: number; min?: number };
  translatable?: boolean;
  useConditionalField: (defaultValue: boolean) => FieldBag<string, boolean>;
  useField: (defaultValue: number) => FieldBag<string, number>;
}) {
  const context = { ...i18nContext, ...i18nContextExtra };

  function ConditionalNumberInputField({
    defaultConditionalValue,
    defaultValue,
    ...rest
  }: ConditionalNumberInputFieldProps) {
    const conditionalField = useConditionalField(defaultConditionalValue);
    const { disabled, error, ...field } = useField(defaultValue);
    const { t } = useI18nLangContext(context);
    const message = error ? t(error) : undefined;

    return (
      <Field error={message} label={t("label")} {...rest}>
        <HStack>
          <Checkbox {...conditionalField} />
          <NumberInput
            bgColor={translatable ? "bg.info" : undefined}
            disabled={disabled || !conditionalField.value}
            {...inputProps}
            {...field}
          />
        </HStack>
      </Field>
    );
  }

  return ConditionalNumberInputField;
}

//------------------------------------------------------------------------------
// Create Cost Input Field
//------------------------------------------------------------------------------

export type CostInputFieldProps = Props<number>;
export type NullableCostInputFieldProps = Props<number | null>;

export function createCostInputField({
  i18nContext,
  i18nContextExtra,
  inputProps,
  translatable,
  useField,
}: {
  i18nContext: I18nFieldContext<"label">;
  i18nContextExtra?: Record<string, I18nString>;
  inputProps?: { max?: number; min?: number };
  translatable?: boolean;
  useField: (defaultValue: number) => FieldBag<string, number>;
}) {
  const context = { ...i18nContext, ...i18nContextExtra };

  function CostInputField({ defaultValue, ...rest }: CostInputFieldProps) {
    const { error, ...field } = useField(defaultValue);
    const { t } = useI18nLangContext(context);
    const message = error ? t(error) : undefined;

    return (
      <Field error={message} label={t("label")} {...rest}>
        <CostInput bgColor={translatable ? "bg.info" : undefined} {...inputProps} {...field} />
      </Field>
    );
  }

  return CostInputField;
}

export function createNullableCostInputField({
  i18nContext,
  i18nContextExtra,
  inputProps,
  translatable,
  useField,
}: {
  i18nContext: I18nFieldContext<"label">;
  i18nContextExtra?: Record<string, I18nString>;
  inputProps?: { max?: number; min?: number };
  translatable?: boolean;
  useField: (defaultValue: number | null) => FieldBag<string, number | null>;
}) {
  const context = { ...i18nContext, ...i18nContextExtra };

  function NullableCostInputField({ defaultValue, ...rest }: NullableCostInputFieldProps) {
    const { disabled, error, onValueChange, value, ...field } = useField(defaultValue);
    const { t } = useI18nLangContext(context);
    const message = error ? t(error) : undefined;
    const specified = value !== null;

    return (
      <Field error={message} label={t("label")} {...rest}>
        <HStack>
          <Checkbox
            disabled={disabled}
            name={`${field.name}-specified`}
            onValueChange={(checked) => onValueChange(checked ? 0 : null)}
            value={specified}
          />
          <CostInput
            bgColor={translatable ? "bg.info" : undefined}
            disabled={disabled || !specified}
            {...inputProps}
            {...field}
            onValueChange={onValueChange}
            value={value ?? 0}
          />
        </HStack>
      </Field>
    );
  }

  return NullableCostInputField;
}

//------------------------------------------------------------------------------
// Create Distance Input Field
//------------------------------------------------------------------------------

export type DistanceInputFieldProps = Props<number>;

export function createDistanceInputField({
  i18nContext,
  i18nContextExtra,
  inputProps,
  translatable,
  useField,
}: {
  i18nContext: I18nFieldContext<"label">;
  i18nContextExtra?: Record<string, I18nString>;
  inputProps?: { max?: number; min?: number };
  translatable?: boolean;
  useField: (defaultValue: number) => FieldBag<string, number>;
}) {
  const context = { ...i18nContext, ...i18nContextExtra };

  function DistanceInputField({ defaultValue, ...rest }: DistanceInputFieldProps) {
    const { error, ...field } = useField(defaultValue);
    const { t } = useI18nLangContext(context);
    const message = error ? t(error) : undefined;

    return (
      <Field error={message} label={t("label")} {...rest}>
        <DistanceInput bgColor={translatable ? "bg.info" : undefined} {...inputProps} {...field} />
      </Field>
    );
  }

  return DistanceInputField;
}

//------------------------------------------------------------------------------
// Create Equipment Bundle Field
//------------------------------------------------------------------------------

export type EquipmentBundleFieldProps = Props<EquipmentBundle> & {
  sourceId: string;
};

export function createEquipmentBundleField({
  i18nContext,
  i18nContextExtra,
  translatable,
  useField,
}: {
  i18nContext: I18nFieldContext<"label">;
  i18nContextExtra?: Record<string, I18nString>;
  translatable?: boolean;
  useField: (defaultValue: EquipmentBundle) => FieldBag<string, EquipmentBundle>;
}) {
  const context = { ...i18nContext, ...i18nContextExtra };

  function EquipmentBundleField({ defaultValue, sourceId, ...rest }: EquipmentBundleFieldProps) {
    const { error, ...field } = useField(defaultValue);
    const { t } = useI18nLangContext(context);
    const message = error ? t(error) : undefined;

    return (
      <Field error={message} label={t("label")} {...rest}>
        <EquipmentBundleEditor
          bgColor={translatable ? "bg.info" : undefined}
          sourceId={sourceId}
          w="full"
          withinDialog
          {...field}
        />
      </Field>
    );
  }

  return EquipmentBundleField;
}

//------------------------------------------------------------------------------
// Create Feature Entries Field
//------------------------------------------------------------------------------

export type FeatureEntriesFieldProps = Props<FeatureEntry[]> & {
  sourceId: string;
};

export function createFeatureEntriesField({
  i18nContext,
  i18nContextExtra,
  translatable,
  useField,
}: {
  i18nContext: I18nFieldContext<"label">;
  i18nContextExtra?: Record<string, I18nString>;
  translatable?: boolean;
  useField: (defaultValue: FeatureEntry[]) => FieldBag<string, FeatureEntry[]>;
}) {
  const context = { ...i18nContext, ...i18nContextExtra };

  function FeatureEntriesField({ defaultValue, sourceId, ...rest }: FeatureEntriesFieldProps) {
    const { error, ...field } = useField(defaultValue);
    const { t } = useI18nLangContext(context);
    const message = error ? t(error) : undefined;

    return (
      <Field error={message} label={t("label")} {...rest}>
        <FeatureEntriesEditor
          bgColor={translatable ? "bg.info" : undefined}
          sourceId={sourceId}
          w="full"
          withinDialog
          {...field}
        />
      </Field>
    );
  }

  return FeatureEntriesField;
}

//------------------------------------------------------------------------------
// Create Input Field
//------------------------------------------------------------------------------

export type InputFieldProps = Props<string>;

export function createInputField({
  i18nContext,
  i18nContextExtra,
  translatable,
  useField,
}: {
  i18nContext: I18nFieldContext<"label" | "placeholder">;
  i18nContextExtra?: Record<string, I18nString>;
  translatable?: boolean;
  useField: (defaultValue: string) => FieldBag<string, string>;
}) {
  const context = { ...i18nContext, ...i18nContextExtra };

  function InputField({ defaultValue, ...rest }: InputFieldProps) {
    const { error, ...field } = useField(defaultValue);
    const { t } = useI18nLangContext(context);
    const message = error ? t(error) : undefined;

    return (
      <Field error={message} label={t("label")} {...rest}>
        <Input
          bgColor={translatable ? "bg.info" : undefined}
          placeholder={t("placeholder")}
          {...field}
        />
      </Field>
    );
  }

  return InputField;
}

//------------------------------------------------------------------------------
// Create Language Entries Field
//------------------------------------------------------------------------------

export type LanguageEntriesFieldProps = Props<LanguageEntry[]> & {
  sourceId: string;
};

export function createLanguageEntriesField({
  i18nContext,
  i18nContextExtra,
  useField,
  useOptions,
}: {
  i18nContext: I18nFieldContext<"label">;
  i18nContextExtra?: Record<string, I18nString>;
  useField: (defaultValue: LanguageEntry[]) => FieldBag<string, LanguageEntry[]>;
  useOptions: (sourceId: string) => ResourceOption[];
}) {
  const context = { ...i18nContext, ...i18nContextExtra };

  function LanguageEntriesField({ defaultValue, sourceId, ...rest }: LanguageEntriesFieldProps) {
    const [mode, setMode] = useState<CreatureLanguageMode>("speaks");
    const options = useOptions(sourceId);
    const modeOptions = useCreatureLanguageModeOptions();
    const { error, onValueChange, value } = useField(defaultValue);
    const { t } = useI18nLangContext(context);
    const message = error ? t(error) : undefined;

    const languageIds = useMemo(() => value.map(({ language_id }) => language_id), [value]);

    const handleLanguageIdsChange = useCallback(
      (ids: string[]) => {
        onValueChange(
          ids.map(
            (id) =>
              value.find(({ language_id }) => language_id === id) ?? {
                language_id: id,
                mode,
              },
          ),
        );
      },
      [mode, onValueChange, value],
    );

    return (
      <Field error={message} label={t("label")} {...rest}>
        <HStack align="flex-start" gap={1} w="full">
          <Select.Enum
            onValueChange={setMode}
            options={modeOptions}
            value={mode}
            w="11rem"
            withinDialog
          />
          <ResourceSearch
            hideFilter
            onValueChange={handleLanguageIdsChange}
            options={options}
            value={languageIds}
            withinDialog
          />
        </HStack>
      </Field>
    );
  }

  return LanguageEntriesField;
}

//------------------------------------------------------------------------------
// Create Large Switch Field
//------------------------------------------------------------------------------

export type LargeSwitchFieldProps = Props<boolean>;

export function createLargeSwitchField({
  i18nContext,
  i18nContextExtra,
  useField,
}: {
  i18nContext: I18nFieldContext<"label">;
  i18nContextExtra?: Record<string, I18nString>;
  useField: (defaultValue: boolean) => FieldBag<string, boolean>;
}) {
  const context = { ...i18nContext, ...i18nContextExtra };

  function LargeSwitchField({ defaultValue, ...rest }: SwitchFieldProps) {
    const { error, ...field } = useField(defaultValue);
    const { t } = useI18nLangContext(context);
    const message = error ? t(error) : undefined;

    return (
      <Field error={message} label={t("label")} {...rest}>
        <HStack flex={1}>
          <Switch size="lg" {...field} />
        </HStack>
      </Field>
    );
  }

  return LargeSwitchField;
}

//------------------------------------------------------------------------------
// Create Multiple Select Enum Field
//------------------------------------------------------------------------------

export type MultipleSelectEnumFieldProps<T extends string> = Props<T[]>;

export function createMultipleSelectEnumField<T extends string>({
  i18nContext,
  i18nContextExtra,
  translatable,
  useOptions,
  useField,
}: {
  i18nContext: I18nFieldContext<"label" | "placeholder">;
  i18nContextExtra?: Record<string, I18nString>;
  translatable?: boolean;
  useOptions: () => SelectOption<T>[];
  useField: (defaultValue: T[]) => FieldBag<string, T[]>;
}) {
  const context = { ...i18nContext, ...i18nContextExtra };

  function MultipleSelectEnumField({ defaultValue, ...rest }: MultipleSelectEnumFieldProps<T>) {
    const options = useOptions();
    const { error, ...field } = useField(defaultValue);
    const { t } = useI18nLangContext(context);
    const message = error ? t(error) : undefined;

    return (
      <Field error={message} label={t("label")} {...rest}>
        <Select.Enum
          bgColor={translatable ? "bg.info" : undefined}
          multiple
          options={options}
          placeholder={t("placeholder")}
          withinDialog
          {...field}
        />
      </Field>
    );
  }

  return MultipleSelectEnumField;
}

//------------------------------------------------------------------------------
// Create Multiple Select Ids Field
//------------------------------------------------------------------------------

export type MultipleSelectIdsFieldProps<T extends string> = Props<T[]> & {
  sourceId: string;
};

export function createMultipleSelectIdsField<T extends string>({
  i18nContext,
  i18nContextExtra,
  translatable,
  useOptions,
  useField,
}: {
  i18nContext: I18nFieldContext<"label" | "placeholder">;
  i18nContextExtra?: Record<string, I18nString>;
  translatable?: boolean;
  useOptions: (sourceId: string) => SelectOption<T>[];
  useField: (defaultValue: T[]) => FieldBag<string, T[]>;
}) {
  const context = { ...i18nContext, ...i18nContextExtra };

  function MultipleSelectIdsField({
    sourceId,
    defaultValue,
    ...rest
  }: MultipleSelectIdsFieldProps<T>) {
    const options = useOptions(sourceId);
    const { error, ...field } = useField(defaultValue);
    const { t } = useI18nLangContext(context);
    const message = error ? t(error) : undefined;

    return (
      <Field error={message} label={t("label")} {...rest}>
        <Select.Enum
          bgColor={translatable ? "bg.info" : undefined}
          multiple
          options={options}
          placeholder={t("placeholder")}
          withinDialog
          {...field}
          disabled={options.length === 0}
        />
      </Field>
    );
  }

  return MultipleSelectIdsField;
}

//------------------------------------------------------------------------------
// Create Number Input Field
//------------------------------------------------------------------------------

export type NumberInputFieldProps = Props<number>;

export function createNumberInputField({
  i18nContext,
  i18nContextExtra,
  inputProps,
  translatable,
  useField,
}: {
  i18nContext: I18nFieldContext<"label">;
  i18nContextExtra?: Record<string, I18nString>;
  inputProps?: { max?: number; min?: number };
  translatable?: boolean;
  useField: (defaultValue: number) => FieldBag<string, number>;
}) {
  const context = { ...i18nContext, ...i18nContextExtra };

  function NumberInputField({ defaultValue, ...rest }: NumberInputFieldProps) {
    const { error, ...field } = useField(defaultValue);
    const { t } = useI18nLangContext(context);
    const message = error ? t(error) : undefined;

    return (
      <Field error={message} label={t("label")} {...rest}>
        <NumberInput bgColor={translatable ? "bg.info" : undefined} {...inputProps} {...field} />
      </Field>
    );
  }

  return NumberInputField;
}

//------------------------------------------------------------------------------
// Create Resource Search Field
//------------------------------------------------------------------------------

export type ResourceSearchFieldProps = Props<string[]> & { sourceId: string };

export function createResourceSearchField({
  hideFilter,
  hideSelectedTags,
  i18nContext,
  i18nContextExtra,
  translatable,
  useOptions,
  useField,
}: {
  hideFilter?: boolean;
  hideSelectedTags?: boolean;
  i18nContext: I18nFieldContext<"label" | "placeholder">;
  i18nContextExtra?: Record<string, I18nString>;
  translatable?: boolean;
  useOptions: (sourceId: string) => ResourceOption[];
  useField: (defaultValue: string[]) => FieldBag<string, string[]>;
}) {
  const context = { ...i18nContext, ...i18nContextExtra };

  function ResourceSearchField({ sourceId, defaultValue, ...rest }: ResourceSearchFieldProps) {
    const options = useOptions(sourceId);

    const { error, ...field } = useField(defaultValue);
    const { t } = useI18nLangContext(context);
    const message = error ? t(error) : undefined;

    return (
      <Field error={message} label={t("label")} {...rest}>
        <ResourceSearch
          bgColor={translatable ? "bg.info" : undefined}
          hideFilter={hideFilter}
          hideSelectedTags={hideSelectedTags}
          options={options}
          withinDialog
          {...field}
        />
      </Field>
    );
  }

  return ResourceSearchField;
}

//------------------------------------------------------------------------------
// Create Select Enum Field
//------------------------------------------------------------------------------

export type SelectEnumFieldProps<T extends string> = Props<T>;

export function createSelectEnumField<T extends string>({
  i18nContext,
  i18nContextExtra,
  translatable,
  useOptions,
  useField,
}: {
  i18nContext: I18nFieldContext<"label">;
  i18nContextExtra?: Record<string, I18nString>;
  translatable?: boolean;
  useOptions: () => SelectOption<T>[];
  useField: (defaultValue: T) => FieldBag<string, T>;
}) {
  const context = { ...i18nContext, ...i18nContextExtra };

  function SelectEnumField({ defaultValue, ...rest }: SelectEnumFieldProps<T>) {
    const options = useOptions();
    const { error, ...field } = useField(defaultValue);
    const { t } = useI18nLangContext(context);
    const message = error ? t(error) : undefined;

    return (
      <Field error={message} label={t("label")} {...rest}>
        <Select.Enum
          bgColor={translatable ? "bg.info" : undefined}
          options={options}
          withinDialog
          {...field}
        />
      </Field>
    );
  }

  return SelectEnumField;
}

//------------------------------------------------------------------------------
// Create Select Field
//------------------------------------------------------------------------------

export type SelectFieldProps<T> = Props<T>;

export function createSelectField<T>({
  i18nContext,
  i18nContextExtra,
  inputProps,
  translatable,
  useOptions,
  useField,
}: {
  i18nContext: I18nFieldContext<"label">;
  i18nContextExtra?: Record<string, I18nString>;
  inputProps: { parse: (value: string) => T; stringify: (value: T) => string };
  translatable?: boolean;
  useOptions: () => SelectOption<T>[];
  useField: (defaultValue: T) => FieldBag<string, T>;
}) {
  const context = { ...i18nContext, ...i18nContextExtra };

  function SelectField({ defaultValue, ...rest }: SelectFieldProps<T>) {
    const options = useOptions();
    const { error, ...field } = useField(defaultValue);
    const { t } = useI18nLangContext(context);
    const message = error ? t(error) : undefined;

    return (
      <Field error={message} label={t("label")} {...rest}>
        <Select
          bgColor={translatable ? "bg.info" : undefined}
          options={options}
          withinDialog
          {...inputProps}
          {...field}
        />
      </Field>
    );
  }

  return SelectField;
}

//------------------------------------------------------------------------------
// Create Select Id Field
//------------------------------------------------------------------------------

export type SelectIdFieldProps<T extends string> = Props<T> & {
  sourceId: string;
};

export function createSelectIdField<T extends string>({
  i18nContext,
  i18nContextExtra,
  translatable,
  useOptions,
  useField,
}: {
  i18nContext: I18nFieldContext<"label">;
  i18nContextExtra?: Record<string, I18nString>;
  translatable?: boolean;
  useOptions: (sourceId: string) => SelectOption<T>[];
  useField: (defaultValue: T) => FieldBag<string, T>;
}) {
  const context = { ...i18nContext, ...i18nContextExtra };

  function SelectIdField({ sourceId, defaultValue, ...rest }: SelectIdFieldProps<T>) {
    const options = useOptions(sourceId);
    const { error, ...field } = useField(defaultValue);
    const { t } = useI18nLangContext(context);
    const message = error ? t(error) : undefined;

    return (
      <Field error={message} label={t("label")} {...rest}>
        <Select.Enum
          bgColor={translatable ? "bg.info" : undefined}
          options={options}
          withinDialog
          {...field}
        />
      </Field>
    );
  }

  return SelectIdField;
}

//------------------------------------------------------------------------------
// Create Speed Input Field
//------------------------------------------------------------------------------

export type SpeedInputFieldProps = Props<number>;

export function createSpeedInputField({
  i18nContext,
  i18nContextExtra,
  inputProps,
  translatable,
  useField,
}: {
  i18nContext: I18nFieldContext<"label">;
  i18nContextExtra?: Record<string, I18nString>;
  inputProps?: { max?: number; min?: number };
  translatable?: boolean;
  useField: (defaultValue: number) => FieldBag<string, number>;
}) {
  const context = { ...i18nContext, ...i18nContextExtra };

  function SpeedInputField({ defaultValue, ...rest }: SpeedInputFieldProps) {
    const { error, ...field } = useField(defaultValue);
    const { t } = useI18nLangContext(context);
    const message = error ? t(error) : undefined;

    return (
      <Field error={message} label={t("label")} {...rest}>
        <SpeedInput bgColor={translatable ? "bg.info" : undefined} {...inputProps} {...field} />
      </Field>
    );
  }

  return SpeedInputField;
}

//------------------------------------------------------------------------------
// Create Switch Field
//------------------------------------------------------------------------------

export type SwitchFieldProps = Props<boolean>;

export function createSwitchField({
  i18nContext,
  i18nContextExtra,
  useField,
}: {
  i18nContext: I18nFieldContext<"label">;
  i18nContextExtra?: Record<string, I18nString>;
  useField: (defaultValue: boolean) => FieldBag<string, boolean>;
}) {
  const context = { ...i18nContext, ...i18nContextExtra };

  function SwitchField({ defaultValue, hidden }: SwitchFieldProps) {
    const field = useField(defaultValue);
    const { t } = useI18nLangContext(context);

    return <Switch hidden={hidden} label={t("label")} size="lg" {...field} />;
  }

  return SwitchField;
}

//------------------------------------------------------------------------------
// Create Textarea Field
//------------------------------------------------------------------------------

export type TextareaFieldProps = Props<string>;

export function createTextareaField({
  i18nContext,
  i18nContextExtra,
  inputProps,
  translatable,
  useField,
}: {
  i18nContext: I18nFieldContext<"label" | "placeholder">;
  i18nContextExtra?: Record<string, I18nString>;
  inputProps?: { rows?: number };
  translatable?: boolean;
  useField: (defaultValue: string) => FieldBag<string, string>;
}) {
  const context = {
    ...i18nContext,
    ...i18nContextExtra,
  };

  function TextareaField({ defaultValue, ...rest }: TextareaFieldProps) {
    const { error, ...field } = useField(defaultValue);
    const { t } = useI18nLangContext(context);
    const message = error ? t(error) : undefined;
    const { label, ...fieldProps } = rest;
    const resources = useActiveSourceReferenceResources();
    const [resourceLinkPickerOpen, setResourceLinkPickerOpen] = useState(false);
    const [resourceLinkInitialQuery, setResourceLinkInitialQuery] = useState("");
    const insertResourceLinkRef = useRef<((text: string) => void) | undefined>(undefined);
    const resourceLinkFallbackRef = useRef("");

    return (
      <>
        <RichTextTextareaField
          bgColor={translatable ? "bg.info" : undefined}
          error={message}
          fieldProps={fieldProps}
          label={label ?? t("label")}
          onLinkRequest={(insertText, fallback) => {
            insertResourceLinkRef.current = insertText;
            resourceLinkFallbackRef.current = fallback;
            setResourceLinkInitialQuery(fallback);
            setResourceLinkPickerOpen(true);
          }}
          placeholder={t("placeholder")}
          {...inputProps}
          {...field}
        />
        <ResourceLinkSearchDialog
          initialQuery={resourceLinkInitialQuery}
          onOpenChange={setResourceLinkPickerOpen}
          onSelect={(resource: Resource) => {
            insertResourceLinkRef.current?.(
              serializeResourceLink(resource, resourceLinkFallbackRef.current),
            );
            resourceLinkFallbackRef.current = "";
          }}
          open={resourceLinkPickerOpen}
          resources={resources}
        />
      </>
    );
  }

  return TextareaField;
}

//------------------------------------------------------------------------------
// Create Time Input Field
//------------------------------------------------------------------------------

export type TimeInputFieldProps = Props<number>;

export function createTimeInputField({
  i18nContext,
  i18nContextExtra,
  inputProps,
  translatable,
  useField,
}: {
  i18nContext: I18nFieldContext<"label">;
  i18nContextExtra?: Record<string, I18nString>;
  inputProps?: { max?: number; min?: number };
  translatable?: boolean;
  useField: (defaultValue: number) => FieldBag<string, number>;
}) {
  const context = { ...i18nContext, ...i18nContextExtra };

  function TimeInputField({ defaultValue, ...rest }: TimeInputFieldProps) {
    const { error, ...field } = useField(defaultValue);
    const { t } = useI18nLangContext(context);
    const message = error ? t(error) : undefined;

    return (
      <Field error={message} label={t("label")} {...rest}>
        <TimeInput bgColor={translatable ? "bg.info" : undefined} {...inputProps} {...field} />
      </Field>
    );
  }

  return TimeInputField;
}

//------------------------------------------------------------------------------
// Create Weight Input Field
//------------------------------------------------------------------------------

export type WeightInputFieldProps = Props<number>;
export type NullableWeightInputFieldProps = Props<number | null>;

export function createWeightInputField({
  i18nContext,
  i18nContextExtra,
  inputProps,
  translatable,
  useField,
}: {
  i18nContext: I18nFieldContext<"label">;
  i18nContextExtra?: Record<string, I18nString>;
  inputProps?: { max?: number; min?: number };
  translatable?: boolean;
  useField: (defaultValue: number) => FieldBag<string, number>;
}) {
  const context = { ...i18nContext, ...i18nContextExtra };

  function WeightInputField({ defaultValue, ...rest }: WeightInputFieldProps) {
    const { error, ...field } = useField(defaultValue);
    const { t } = useI18nLangContext(context);
    const message = error ? t(error) : undefined;

    return (
      <Field error={message} label={t("label")} {...rest}>
        <WeightInput bgColor={translatable ? "bg.info" : undefined} {...inputProps} {...field} />
      </Field>
    );
  }

  return WeightInputField;
}

export function createNullableWeightInputField({
  i18nContext,
  i18nContextExtra,
  inputProps,
  translatable,
  useField,
}: {
  i18nContext: I18nFieldContext<"label">;
  i18nContextExtra?: Record<string, I18nString>;
  inputProps?: { max?: number; min?: number };
  translatable?: boolean;
  useField: (defaultValue: number | null) => FieldBag<string, number | null>;
}) {
  const context = { ...i18nContext, ...i18nContextExtra };

  function NullableWeightInputField({ defaultValue, ...rest }: NullableWeightInputFieldProps) {
    const { disabled, error, onValueChange, value, ...field } = useField(defaultValue);
    const { t } = useI18nLangContext(context);
    const message = error ? t(error) : undefined;
    const specified = value !== null;

    return (
      <Field error={message} label={t("label")} {...rest}>
        <HStack>
          <Checkbox
            disabled={disabled}
            name={`${field.name}-specified`}
            onValueChange={(checked) => onValueChange(checked ? 0 : null)}
            value={specified}
          />
          <WeightInput
            bgColor={translatable ? "bg.info" : undefined}
            disabled={disabled || !specified}
            {...inputProps}
            {...field}
            onValueChange={onValueChange}
            value={value ?? 0}
          />
        </HStack>
      </Field>
    );
  }

  return NullableWeightInputField;
}
