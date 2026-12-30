import { Grid, HStack, VStack } from "@chakra-ui/react";
import { XIcon } from "lucide-react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { BenefitContribution } from "~/models/character-sheets/benefit";
import { proficiencyTextSchema } from "~/models/character-sheets/character-sheet";
import type { Choice } from "~/models/character-sheets/choices/schema";
import { equipmentSlotSchema } from "~/models/character-sheets/contributions/equipment-slots";
import {
  operationsFor,
  withTarget,
  withOperation,
} from "~/models/character-sheets/contributions/targets";
import { hasValidFormula, isValidFormula } from "~/models/character-sheets/validate-benefits";
import IconButton from "~/ui/icon-button";
import Input from "~/ui/input";
import Select from "~/ui/select";
import CurrencyFields from "../currency-fields";
import { useResourceEditorLang } from "../resource-editor-language-context";
import CircumstanceInput from "./circumstance-input";
import ContributionValueSelect from "./contribution-value-select";
import FormulaInput from "./formula-input";
import SpellGrantEditor from "./spell-grant-editor";
import { useContributionTargets } from "./use-contribution-targets";

//------------------------------------------------------------------------------
// Contribution Editor Props
//------------------------------------------------------------------------------

type ContributionEditorProps = {
  choices: Choice[];
  onChange: (value: BenefitContribution) => void;
  onRemove: () => void;
  value: BenefitContribution;
};

//------------------------------------------------------------------------------
// Contribution Editor
//------------------------------------------------------------------------------

export default function ContributionEditor({
  choices,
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
          <Grid templateColumns="repeat(2,minmax(0,1fr))" gap={1}>
            <Select.Enum
              size="xs"
              minW={0}
              options={operations.map((op) => ({
                label: t(
                  op === "grant" && (target === "equipment_slots" || target === "currencies")
                    ? "add"
                    : op,
                ),
                value: op,
              }))}
              aria-label={t("operation")}
              value={operation}
              onValueChange={(next) => onChange(withOperation(value, next))}
            />
            {value.target === "proficiencies.armor_text" ||
            value.target === "proficiencies.weapon_text" ? (
              <Input
                size="xs"
                bgColor="bg.info"
                aria-label={item.label}
                placeholder={item.label}
                aria-invalid={!proficiencyTextSchema.safeParse(value.value).success}
                value={value.value[lang] ?? ""}
                onValueChange={(text) =>
                  onChange({ ...value, value: { ...value.value, [lang]: text } })
                }
              />
            ) : value.target === "equipment_slots" ? (
              <>
                <Input
                  size="xs"
                  aria-label={t("slot_id")}
                  placeholder={t("slot_id")}
                  value={value.operation !== "revoke" ? value.value.id : value.value}
                  aria-invalid={
                    !equipmentSlotSchema.shape.id.safeParse(
                      value.operation !== "revoke" ? value.value.id : value.value,
                    ).success
                  }
                  onValueChange={(id) =>
                    onChange(
                      value.operation !== "revoke"
                        ? { ...value, value: { ...value.value, id } }
                        : { ...value, value: id },
                    )
                  }
                />
                {value.operation !== "revoke" && (
                  <Input
                    gridColumn="1 / -1"
                    size="xs"
                    bgColor="bg.info"
                    aria-label={t("slot_name")}
                    placeholder={t("slot_name")}
                    value={value.value.name[lang] ?? ""}
                    aria-invalid={
                      !equipmentSlotSchema.shape.name.safeParse(value.value.name).success
                    }
                    onValueChange={(name) =>
                      onChange({
                        ...value,
                        value: { ...value.value, name: { ...value.value.name, [lang]: name } },
                      })
                    }
                  />
                )}
              </>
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
          </Grid>
        )}
        <HStack gap={1}>
          <FormulaInput
            resultType="boolean"
            size="xs"
            aria-label={t("condition")}
            aria-invalid={!!condition && !isValidFormula(condition, "boolean", choices)}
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
  alternative: { en: "Set if better", it: "Imposta se migliore" },
  category: { en: "Category", it: "Categoria" },
  slot_id: { en: "Equipment slot ID", it: "ID area di equipaggiamento" },
  slot_name: { en: "Slot name", it: "Nome area" },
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
  override: { en: "Set and ignore additions", it: "Imposta e ignora aggiunte" },
  remove: { en: "Remove contribution", it: "Rimuovi contributo" },
  resistance: { en: "Resistance", it: "Resistenza" },
  revoke: { en: "Revoke", it: "Revoca" },
  decrease: { en: "Decrease", it: "Decrementa" },
  increase: { en: "Increase", it: "Incrementa" },
  set: { en: "Set", it: "Imposta" },
  subtract_dice: { en: "Subtract dice", it: "Sottrai dadi" },
  target: { en: "Target", it: "Destinazione" },
  vulnerability: { en: "Vulnerability", it: "Vulnerabilità" },
};
