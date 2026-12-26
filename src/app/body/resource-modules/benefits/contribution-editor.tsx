import { Grid, HStack, VStack } from "@chakra-ui/react";
import { CircleIcon, XIcon } from "lucide-react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import {
  characterDefenseSchema,
  characterStatisticSchema,
  contributionWithTargetSchema,
  rollTargetSchema,
  type ContributionWithTarget,
} from "~/models/character-sheets/character-sheet";
import { allowedStatisticReferences } from "~/models/character-sheets/computed-character-sheet";
import { rollOperationSchema } from "~/models/character-sheets/contribution";
import { compileFormula } from "~/models/character-sheets/formula";
import IconButton from "~/ui/icon-button";
import Input from "~/ui/input";
import Select from "~/ui/select";
import ContributionValueSelect from "./contribution-value-select";
import { useContributionTargets } from "./use-contribution-targets";

//------------------------------------------------------------------------------
// Contribution Editor Props
//------------------------------------------------------------------------------

type ContributionEditorProps = {
  onChange: (value: ContributionWithTarget) => void;
  onRemove: () => void;
  value: ContributionWithTarget;
};

//------------------------------------------------------------------------------
// Contribution Editor
//------------------------------------------------------------------------------

export default function ContributionEditor({ onChange, onRemove, value }: ContributionEditorProps) {
  const { t } = useI18nLangContext(i18nContext);
  const { condition, operation, target } = value;
  const groups = useContributionTargets();
  const categoryIndex = groups.findIndex(({ items }) =>
    items.some(
      ({ value, fields }) => value === target || fields.some((field) => field.value === target),
    ),
  );
  const category = groups[categoryIndex]!;
  const itemIndex = category.items.findIndex(
    ({ value, fields }) => value === target || fields.some((field) => field.value === target),
  );
  const item = category.items[itemIndex]!;
  const operations =
    "value" in value
      ? target === "alignment" || target === "size"
        ? ["set"]
        : target === "damage_defenses" || target === "condition_defenses"
          ? [...characterDefenseSchema.options, "revoke"]
          : ["grant", "revoke"]
      : [
          "set",
          "alternative",
          "override",
          "add",
          ...(rollTargetSchema.safeParse(target).success ? rollOperationSchema.options : []),
        ];

  function changeTarget(next: string) {
    if (next === target) return;
    switch (next) {
      case "alignment":
        return onChange({ condition, operation: "set", target: next, value: "true_neutral" });
      case "size":
        return onChange({ condition, operation: "set", target: next, value: "medium" });
      case "condition_defenses":
      case "damage_defenses":
        return onChange({ condition, operation: "resistance", target: next, value: "" });
      case "proficiencies.armor_types":
        return onChange({ condition, operation: "grant", target: next, value: "light" });
      case "proficiencies.weapon_types":
        return onChange({ condition, operation: "grant", target: next, value: "simple" });
      case "proficiencies.tool_ids":
      case "proficiencies.armor_ids":
      case "proficiencies.weapon_ids":
      case "proficiencies.language_ids":
        return onChange({ condition, operation: "grant", target: next, value: "" });
      default: {
        const statistic = characterStatisticSchema.parse(next);
        if (
          !("value" in value) &&
          (!rollOperationSchema.safeParse(operation).success ||
            rollTargetSchema.safeParse(next).success)
        ) {
          return onChange({ ...value, target: statistic });
        }
        onChange({ condition, formula: "0", operation: "add", target: statistic });
      }
    }
  }

  function changeOperation(next: string) {
    if ("value" in value) {
      if (value.operation === "set") return;
      if (value.target === "damage_defenses" || value.target === "condition_defenses") {
        onChange({
          ...value,
          operation: next === "revoke" ? next : characterDefenseSchema.parse(next),
        });
      } else if (next === "revoke" || next === "grant") onChange({ ...value, operation: next });
      return;
    }
    const base = { condition, target: value.target };
    if (next === "advantage" || next === "disadvantage") {
      onChange({ ...base, operation: next });
    } else if (next === "add_dice" || next === "subtract_dice") {
      const formula =
        value.operation === "add_dice" || value.operation === "subtract_dice"
          ? value.formula
          : "1d4";
      onChange({ ...base, formula, operation: next });
    } else if (next === "set" || next === "alternative" || next === "override" || next === "add") {
      const formula =
        "formula" in value && !rollOperationSchema.safeParse(operation).success
          ? value.formula
          : "0";
      onChange(
        contributionWithTargetSchema.parse({
          ...base,
          condition: condition?.trim() || undefined,
          formula: formula.trim() || "0",
          operation: next,
        }),
      );
    }
  }

  return (
    <HStack align="flex-start" gap={1}>
      <HStack h="var(--chakra-sizes-8)" justify="center" flexShrink={0} color="fg.muted">
        <CircleIcon size={6} fill="currentColor" strokeWidth={0} aria-hidden="true" />
      </HStack>
      <VStack align="stretch" flex="1" gap={1} minW={0}>
        <HStack gap={1}>
          <Select
            minW={0}
            size="xs"
            options={groups.map(({ label }, value) => ({ label, value }))}
            parse={(value) => Number(value)}
            stringify={(value) => String(value)}
            value={categoryIndex}
            aria-label={t("category")}
            onValueChange={(index) => {
              const next = groups[index]!.items[0]!;
              changeTarget(next.fields[0]?.value ?? next.value);
            }}
          />
          <Select.Enum
            minW={0}
            size="xs"
            options={category.items.map(({ label, value }) => ({ label, value }))}
            aria-label={t("target")}
            value={item.value}
            onValueChange={(next) => {
              const selected = category.items.find(({ value }) => value === next)!;
              changeTarget(selected.fields[0]?.value ?? selected.value);
            }}
          />
          {item.fields.length > 0 && (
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
        <Grid templateColumns="repeat(2,minmax(0,1fr))" gap={1}>
          <Select.Enum
            size="xs"
            minW={0}
            options={operations.map((op) => ({ label: t(op), value: op }))}
            aria-label={t("operation")}
            value={operation}
            onValueChange={changeOperation}
          />
          {"value" in value && <ContributionValueSelect entry={value} onChange={onChange} />}
          {"formula" in value && (
            <Input
              size="xs"
              aria-label={t("formula")}
              aria-invalid={
                value.operation !== "add_dice" &&
                value.operation !== "subtract_dice" &&
                !isValidFormula(value.formula, "number")
              }
              placeholder={t("formula")}
              value={value.formula}
              onValueChange={(formula) => onChange({ ...value, formula })}
            />
          )}
        </Grid>
        <HStack gap={1}>
          <Input
            size="xs"
            aria-label={t("condition")}
            aria-invalid={!!condition && !isValidFormula(condition, "boolean")}
            placeholder={t("condition")}
            value={condition ?? ""}
            onValueChange={(text) => onChange({ ...value, condition: text || undefined })}
          />
          {value.operation === "add" && (
            <Input
              size="xs"
              aria-label={t("maximum")}
              aria-invalid={!!value.maximum && !isValidFormula(value.maximum, "number")}
              placeholder={t("maximum")}
              value={value.maximum ?? ""}
              onValueChange={(maximum) => onChange({ ...value, maximum: maximum || undefined })}
            />
          )}
        </HStack>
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
  condition: { en: "Condition", it: "Condizione" },
  property: { en: "Property", it: "Proprietà" },
  disadvantage: { en: "Disadvantage", it: "Svantaggio" },
  formula: { en: "Formula", it: "Formula" },
  grant: { en: "Grant", it: "Conferisci" },
  immunity: { en: "Immunity", it: "Immunità" },
  maximum: { en: "Maximum", it: "Massimo" },
  operation: { en: "Operation", it: "Operazione" },
  override: { en: "Set and ignore additions", it: "Imposta e ignora aggiunte" },
  remove: { en: "Remove contribution", it: "Rimuovi contributo" },
  resistance: { en: "Resistance", it: "Resistenza" },
  revoke: { en: "Revoke", it: "Revoca" },
  set: { en: "Set", it: "Imposta" },
  subtract_dice: { en: "Subtract dice", it: "Sottrai dadi" },
  target: { en: "Target", it: "Destinazione" },
  vulnerability: { en: "Vulnerability", it: "Vulnerabilità" },
};

//------------------------------------------------------------------------------
// Formula Validation
//------------------------------------------------------------------------------

function isValidFormula(source: string, type: "boolean" | "number") {
  try {
    return compileFormula(source, allowedStatisticReferences).type === type;
  } catch {
    return false;
  }
}
