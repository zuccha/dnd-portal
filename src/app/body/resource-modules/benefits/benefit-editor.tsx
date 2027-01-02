import { Input as NumberInput, HStack } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { Benefit, Counter } from "~/models/character-sheets/benefit";
import type { Choice } from "~/models/character-sheets/choices/schema";
import type { FormulaReferences } from "~/models/character-sheets/formula";
import { isValidFormula } from "~/models/character-sheets/validate-benefits";
import Checkbox from "~/ui/checkbox";
import Input from "~/ui/input";
import RichTextTextareaField from "~/ui/rich-text-textarea-field";
import { useResourceEditorLang } from "../resource-editor-language-context";
import BenefitUsageEditor from "./benefit-usage-editor";
import ChoiceOptionSelector from "./choice-option-selector";
import CircumstanceInput from "./circumstance-input";
import ContributionsEditor from "./contributions-editor";
import DescriptionVariantsEditor from "./description-variants-editor";
import FormulaInput from "./formula-input";

//------------------------------------------------------------------------------
// Benefit Editor Props
//------------------------------------------------------------------------------

type BenefitEditorProps = {
  choices: Choice[];
  counters: Counter[];
  allowSelf?: boolean;
  references?: FormulaReferences;
  onChange: (value: Benefit) => void;
  value: Benefit;
};

//------------------------------------------------------------------------------
// Benefit Editor
//------------------------------------------------------------------------------

export default function BenefitEditor({
  choices,
  counters,
  allowSelf,
  references,
  onChange,
  value,
}: BenefitEditorProps) {
  const { activation, condition, description, name, counter_ids } = value;
  const { lang } = useResourceEditorLang();
  const { t } = useI18nLangContext(i18nContext);
  function update(patch: Partial<Benefit>) {
    onChange({ ...value, ...patch });
  }
  return (
    <>
      <HStack>
        <Input
          groupProps={{ flex: 1, minW: 0 }}
          aria-label={t("name")}
          bgColor="bg.info"
          placeholder={t("name")}
          size="xs"
          value={name[lang] ?? ""}
          onValueChange={(text) => update({ name: { ...name, [lang]: text } })}
        />
        <Checkbox
          flexShrink={0}
          label={t("hide_name")}
          value={value.hide_name ?? false}
          onValueChange={(hide_name) => update({ hide_name })}
        />
      </HStack>
      <HStack gap={1}>
        <ChoiceOptionSelector
          choices={choices}
          value={value.group}
          onChange={(group) => update({ group })}
        />
        <NumberInput
          type="number"
          size="xs"
          flexShrink={0}
          w={32}
          min={1}
          placeholder={t("level")}
          aria-label={t("level")}
          value={value.minimum_level ?? ""}
          aria-invalid={
            value.minimum_level !== undefined &&
            (!Number.isInteger(value.minimum_level) || value.minimum_level < 1)
          }
          onChange={(e) =>
            update({
              minimum_level: e.target.value === "" ? undefined : Number(e.target.value),
            })
          }
        />
      </HStack>
      <RichTextTextareaField
        bgColor="bg.info"
        label=""
        placeholder={t("placeholder")}
        rows={4}
        size="xs"
        value={description[lang] ?? ""}
        onValueChange={(text) => update({ description: { ...description, [lang]: text } })}
      />

      <BenefitUsageEditor
        counters={counters}
        activation={activation}
        counter_ids={counter_ids}
        onChange={(patch) => update(patch)}
      />
      <FormulaInput
        resultType="boolean"
        aria-label={t("condition")}
        aria-invalid={!isValidFormula(condition, "boolean", choices, references)}
        placeholder={t("condition")}
        size="xs"
        value={condition ?? ""}
        onValueChange={(text) => update({ condition: text || undefined })}
      />
      <CircumstanceInput
        value={value.circumstance}
        onChange={(circumstance) => update({ circumstance })}
      />
      <DescriptionVariantsEditor
        choices={choices}
        value={value.description_variants ?? []}
        onChange={(description_variants) => update({ description_variants })}
      />
      <ContributionsEditor
        allowSelf={allowSelf}
        references={references}
        choices={choices}
        value={value.contributions}
        onChange={(contributions) => update({ contributions })}
      />
    </>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  level: { en: "Minimum level", it: "Livello minimo" },
  condition: { en: "Benefit condition (optional)", it: "Condizione del beneficio (facoltativa)" },
  hide_name: { en: "Hide name in description", it: "Nascondi nella descrizione" },
  name: { en: "Benefit name", it: "Nome del beneficio" },
  placeholder: {
    en: "Describe the benefit and when it applies",
    it: "Descrivi il beneficio e quando si applica",
  },
};
