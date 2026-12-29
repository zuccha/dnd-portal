import { Button, HStack, Input as NumberInput, Text, VStack } from "@chakra-ui/react";
import { PlusIcon } from "lucide-react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { validChoiceCondition } from "~/models/character-sheets/choices/references";
import type { Choice } from "~/models/character-sheets/choices/schema";
import type { ReplacementRule } from "~/models/character-sheets/choices/schema";
import Select from "~/ui/select";
import { useResourceEditorLang } from "../resource-editor-language-context";
import FormulaInput from "./formula-input";
import SortableEditorEntry from "./sortable-editor-entry";
import { useEditorList } from "./use-editor-list";

//------------------------------------------------------------------------------
// Replacement Rules Editor Props
//------------------------------------------------------------------------------

type ReplacementRulesEditorProps = {
  choices: Choice[];
  onChange: (rules: ReplacementRule[]) => void;
  value: ReplacementRule[];
};

//------------------------------------------------------------------------------
// Replacement Rules Editor
//------------------------------------------------------------------------------

export default function ReplacementRulesEditor({
  choices,
  onChange,
  value,
}: ReplacementRulesEditorProps) {
  const { lang } = useResourceEditorLang();
  const { t } = useI18nLangContext(labels);
  const { add, entryProps, replace } = useEditorList(value, onChange);
  const options = choices.map((c) => ({
    label: c.name[lang] || Object.values(c.name).find(Boolean) || c.key,
    value: c.id,
  }));
  return (
    <VStack align="stretch" gap={1}>
      <HStack justify="space-between">
        <Text fontSize="sm" fontWeight="medium">
          {t("title")}
        </Text>
        <HStack h={0}>
          <Button
            size="2xs"
            variant="ghost"
            disabled={!choices.length}
            onClick={() => add({ choice_ids: [], count: 1, trigger: "level_up" })}
          >
            <PlusIcon />
            {t("add")}
          </Button>
        </HStack>
      </HStack>
      {value.length === 0 && (
        <Text color="fg.muted" fontSize="xs">
          {t("empty")}
        </Text>
      )}
      {value.map((rule, index) => {
        function update(patch: Partial<ReplacementRule>) {
          replace(index, { ...rule, ...patch });
        }
        const selected = rule.choice_ids.map((id) => options.find((o) => o.value === id)?.label);
        const invalidChoices = !selected.length || selected.some((label) => !label);
        const invalidCount = !Number.isInteger(rule.count) || rule.count < 1;
        const invalidCondition = !validChoiceCondition(rule.condition, choices);
        return (
          <SortableEditorEntry
            key={index}
            {...entryProps(rule, index)}
            title={selected.filter(Boolean).join(", ") || t("add")}
            summary={`${t(rule.trigger)} · ${rule.count}`}
            invalid={invalidChoices || invalidCount || invalidCondition}
          >
            <Select.Enum
              multiple
              size="xs"
              aria-label={t("choices")}
              placeholder={t("choices")}
              options={options}
              value={rule.choice_ids}
              aria-invalid={invalidChoices}
              onValueChange={(choice_ids) => update({ choice_ids })}
            />
            <HStack gap={1}>
              <Select.Enum
                size="xs"
                aria-label={t("trigger")}
                options={triggers.map((value) => ({ label: t(value), value }))}
                value={rule.trigger}
                onValueChange={(trigger) => update({ trigger })}
              />
              <Text fontSize="xs" whiteSpace="nowrap">
                {t("count")}
              </Text>
              <NumberInput
                type="number"
                size="xs"
                w={16}
                flexShrink={0}
                min={1}
                aria-label={t("count")}
                aria-invalid={invalidCount}
                value={rule.count || ""}
                onChange={(e) => update({ count: Number(e.target.value) })}
              />
            </HStack>
            <FormulaInput
              resultType="boolean"
              size="xs"
              placeholder={t("condition")}
              aria-label={t("condition")}
              aria-invalid={invalidCondition}
              value={rule.condition ?? ""}
              onValueChange={(v) => update({ condition: v || undefined })}
            />
          </SortableEditorEntry>
        );
      })}
    </VStack>
  );
}

//------------------------------------------------------------------------------
// Replacement Triggers
//------------------------------------------------------------------------------

const triggers = ["level_up", "short_rest", "long_rest"] as const;

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  empty: { en: "No replacement rules defined.", it: "Nessuna regola di sostituzione definita." },
  add: { en: "Rule", it: "Regola" },
  choices: { en: "Replaceable choices", it: "Scelte modificabili" },
  condition: { en: "Condition (optional)", it: "Condizione (facoltativa)" },
  count: { en: "Max replacements", it: "Sostituzioni massime" },
  level_up: { en: "Level up", it: "Passaggio di livello" },
  long_rest: { en: "Long Rest", it: "Riposo Lungo" },
  short_rest: { en: "Short Rest", it: "Riposo Breve" },
  title: { en: "Choice replacement rules", it: "Regole di sostituzione delle scelte" },
  trigger: { en: "When", it: "Quando" },
};
