import { Grid, HStack, VStack } from "@chakra-ui/react";
import { XIcon } from "lucide-react";
import WeaponFilterEditor from "~/app/body/resource-modules/weapon-filter-editor";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { BenefitContribution } from "~/models/character-sheets/benefit";
import type { Choice } from "~/models/character-sheets/choices/schema";
import { isSpeedExemptionEntry } from "~/models/character-sheets/contributions/speed";
import {
  operationsFor,
  withTarget,
  withOperation,
} from "~/models/character-sheets/contributions/targets";
import type { FormulaReferences } from "~/models/character-sheets/formula";
import { hasValidFormula, isValidFormula } from "~/models/character-sheets/validate-benefits";
import Checkbox from "~/ui/checkbox";
import IconButton from "~/ui/icon-button";
import Input from "~/ui/input";
import Select from "~/ui/select";
import CurrencyFields from "../currency-fields";
import { useResourceEditorLang } from "../resource-editor-language-context";
import CircumstanceInput from "./circumstance-input";
import ContributionValueSelect from "./contribution-value-select";
import DamageTypeSelect from "./damage-type-select";
import FormulaInput from "./formula-input";
import SpellGrantEditor from "./spell-grant-editor";
import TargetFiltersEditor from "./target-filters-editor";
import { useContributionTargets } from "./use-contribution-targets";

//------------------------------------------------------------------------------
// Contribution Editor Props
//------------------------------------------------------------------------------

type ContributionEditorProps = {
  choices: Choice[];
  allowSelf?: boolean;
  references?: FormulaReferences;
  onChange: (value: BenefitContribution) => void;
  onRemove: () => void;
  value: BenefitContribution;
};

//------------------------------------------------------------------------------
// Contribution Editor
//------------------------------------------------------------------------------

export default function ContributionEditor({
  choices,
  allowSelf,
  references,
  onChange,
  onRemove,
  value,
}: ContributionEditorProps) {
  const { t } = useI18nLangContext(i18nContext);
  const { lang } = useResourceEditorLang();
  const { condition, operation, target } = value;
  const ValueInput =
    operation === "add_dice" || operation === "subtract_dice" ? Input : FormulaInput;
  const groups = useContributionTargets(choices, target);
  const category = groups.find((group) =>
    group.items.some((item) => item.fields.some((field) => field.value === target)),
  )!;
  const item = category.items.find((item) => item.fields.some((field) => field.value === target))!;
  const operations = operationsFor(target);
  const typedDamage =
    target.endsWith(".damage") &&
    (value.operation === "add" ||
      value.operation === "add_dice" ||
      value.operation === "subtract_dice");
  function changeTarget(next: BenefitContribution["target"]) {
    if (next !== target) onChange(withTarget(value, next));
  }
  return (
    <HStack align="flex-start" gap={1} flex={1} minW={0}>
      <VStack align="stretch" flex="1" gap={1.5} minW={0}>
        <HStack gap={1}>
          <Select.Enum
            minW={0}
            size="xs"
            options={groups}
            value={category.value}
            aria-label={t("category")}
            onValueChange={changeTarget}
          />
          <Select.Enum
            minW={0}
            size="xs"
            options={category.items}
            aria-label={t("target")}
            value={item.value}
            onValueChange={changeTarget}
          />
          {item.fields.length > 1 && (
            <Select.Enum
              minW={0}
              size="xs"
              options={item.fields}
              aria-label={t("property")}
              value={target}
              onValueChange={changeTarget}
            />
          )}
        </HStack>
        {value.target === "spells" ? (
          <SpellGrantEditor
            choices={choices}
            value={value.value}
            onChange={(next) => onChange({ ...value, value: next })}
          />
        ) : (
          <Grid
            templateColumns={typedDamage ? "repeat(3,minmax(0,1fr))" : "repeat(2,minmax(0,1fr))"}
            gap={1}
          >
            <Select.Enum
              size="xs"
              minW={0}
              options={operations.map((op) => ({
                label: t(op === "grant" && target === "currencies" ? "add" : op),
                value: op,
              }))}
              aria-label={t("operation")}
              value={operation}
              onValueChange={(next) => onChange(withOperation(value, next))}
            />
            {value.target === "proficiencies.weapon_filter" ? (
              <WeaponFilterEditor
                value={value.value}
                onChange={(next) => onChange({ ...value, value: next })}
              />
            ) : value.target === "currencies" ? (
              <>
                <Input
                  size="xs"
                  aria-label={t("currency_id")}
                  placeholder={t("currency_id")}
                  value={value.operation !== "revoke" ? value.value.id : value.value}
                  onValueChange={(id) =>
                    onChange(
                      value.operation !== "revoke"
                        ? { ...value, value: { ...value.value, id } }
                        : { ...value, value: id },
                    )
                  }
                />
                {value.operation !== "revoke" && (
                  <CurrencyFields
                    lang={lang}
                    value={value.value}
                    onChange={(next) => onChange({ ...value, value: next })}
                  />
                )}
              </>
            ) : (
              "value" in value && (
                <ContributionValueSelect choices={choices} entry={value} onChange={onChange} />
              )
            )}
            {"formula" in value && (
              <ValueInput
                size="xs"
                aria-label={t("formula")}
                aria-invalid={!hasValidFormula(value, choices)}
                placeholder={t("value")}
                value={value.formula}
                onValueChange={(formula) => onChange({ ...value, formula })}
              />
            )}
            {typedDamage && (
              <DamageTypeSelect
                value={value.damage_type_id}
                onChange={(damage_type_id) => onChange({ ...value, damage_type_id })}
              />
            )}
          </Grid>
        )}
        <HStack gap={1}>
          <FormulaInput
            resultType="boolean"
            size="xs"
            aria-label={t("condition")}
            aria-invalid={!!condition && !isValidFormula(condition, "boolean", choices, references)}
            placeholder={t("condition")}
            value={condition ?? ""}
            onValueChange={(text) => onChange({ ...value, condition: text || undefined })}
          />
          {value.operation === "add" && (
            <FormulaInput
              size="xs"
              aria-label={t("maximum")}
              aria-invalid={!!value.maximum && !isValidFormula(value.maximum, "number", choices)}
              placeholder={t("maximum")}
              value={value.maximum ?? ""}
              onValueChange={(maximum) => onChange({ ...value, maximum: maximum || undefined })}
            />
          )}
        </HStack>
        <CircumstanceInput
          value={value.circumstance}
          onChange={(circumstance) => onChange({ ...value, circumstance })}
        />
        {value.operation !== "note" &&
          ((!("value" in value) && !isSpeedExemptionEntry(value)) ||
            value.target === "damage_defenses" ||
            value.target === "condition_defenses") && (
            <Checkbox
              label={t("situational")}
              value={value.is_situational ?? false}
              onValueChange={(checked) =>
                onChange({ ...value, is_situational: checked || undefined })
              }
              size="xs"
            />
          )}
        {target.startsWith("attacks.") &&
        (value.operation === "note" ||
          "formula" in value ||
          value.operation === "advantage" ||
          value.operation === "disadvantage") ? (
          <TargetFiltersEditor
            allowSelf={allowSelf}
            target={target}
            value={value.target_filters}
            onChange={(target_filters) => onChange({ ...value, target_filters })}
          />
        ) : null}
      </VStack>
      <IconButton Icon={XIcon} label={t("remove")} onClick={onRemove} variant="ghost" size="xs" />
    </HStack>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  add: { en: "Add", it: "Aggiungi" },
  add_dice: { en: "Add dice", it: "Aggiungi dadi" },
  advantage: { en: "Advantage", it: "Vantaggio" },
  category: { en: "Category", it: "Categoria" },
  currency_id: { en: "Currency ID", it: "ID moneta" },
  condition: { en: "Condition", it: "Condizione" },
  property: { en: "Property", it: "Proprietà" },
  disadvantage: { en: "Disadvantage", it: "Svantaggio" },
  formula: { en: "Formula", it: "Formula" },
  value: { en: "Value", it: "Valore" },
  alter: { en: "Modify", it: "Modifica" },
  grant: { en: "Grant", it: "Conferisci" },
  immunity: { en: "Immunity", it: "Immunità" },
  maximum: { en: "Maximum", it: "Massimo" },
  operation: { en: "Operation", it: "Operazione" },
  remove: { en: "Remove contribution", it: "Rimuovi contributo" },
  note: { en: "Note", it: "Nota" },
  situational: { en: "Situational", it: "Situazionale" },
  resistance: { en: "Resistance", it: "Resistenza" },
  revoke: { en: "Revoke", it: "Revoca" },
  decrease: { en: "Decrease", it: "Decrementa" },
  increase: { en: "Increase", it: "Incrementa" },
  set: { en: "Set", it: "Imposta" },
  set_base: { en: "Set base value", it: "Imposta valore base" },
  set_base_if_better: { en: "Set base value if better", it: "Imposta valore base se migliore" },
  set_final: { en: "Set final value", it: "Imposta valore finale" },
  set_final_if_better: { en: "Set final value if better", it: "Imposta valore finale se migliore" },
  subtract_dice: { en: "Subtract dice", it: "Sottrai dadi" },
  target: { en: "Target", it: "Destinazione" },
  vulnerability: { en: "Vulnerability", it: "Vulnerabilità" },
};
