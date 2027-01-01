import { Button, HStack, Text, VStack } from "@chakra-ui/react";
import { PlusIcon } from "lucide-react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { Benefit, Counter } from "~/models/character-sheets/benefit";
import type { Choice } from "~/models/character-sheets/choices/schema";
import type { FormulaReferences } from "~/models/character-sheets/formula";
import { validateBenefits } from "~/models/character-sheets/validate-benefits";
import { createUuid } from "~/utils/uuid";
import { useResourceEditorLang } from "../resource-editor-language-context";
import CounterEditor from "./counter-editor";
import SortableEditorEntry from "./sortable-editor-entry";
import { useEditorList } from "./use-editor-list";

//------------------------------------------------------------------------------
// Counters Editor Props
//------------------------------------------------------------------------------

type CountersEditorProps = {
  benefits: Benefit[];
  choices: Choice[];
  onBenefitsChange: (next: Benefit[]) => void;
  references?: FormulaReferences;
  onChange: (next: Counter[]) => void;
  value: Counter[];
};

//------------------------------------------------------------------------------
// Counters Editor
//------------------------------------------------------------------------------

export default function CountersEditor({
  benefits,
  choices,
  onBenefitsChange,
  references,
  value,
  onChange,
}: CountersEditorProps) {
  const { lang } = useResourceEditorLang();
  const { t } = useI18nLangContext(i18nContext);
  const { add, entryProps, replace } = useEditorList(value, (next) => {
    onChange(next);
    if (next.length >= value.length) return;
    const ids = new Set(next.map((c) => c.id));
    onBenefitsChange(
      benefits.map((benefit) => {
        if (!benefit.counter_ids?.some((id) => !ids.has(id))) return benefit;
        const kept = benefit.counter_ids.filter((id) => ids.has(id));
        return { ...benefit, counter_ids: kept.length ? kept : undefined };
      }),
    );
  });
  return (
    <VStack align="stretch" gap={1}>
      <HStack justify="space-between">
        <Text fontSize="sm" fontWeight="medium">
          {t("counters")}
        </Text>
        <HStack gap={1} h={0}>
          <Button
            size="2xs"
            variant="ghost"
            onClick={() => add({ id: createUuid(), key: "", name: {}, recharge: [] })}
          >
            <PlusIcon />
            {t("counter")}
          </Button>
        </HStack>
      </HStack>
      {value.length === 0 && (
        <Text color="fg.muted" fontSize="xs">
          {t("empty")}
        </Text>
      )}
      {value.map((item, index) => {
        const title =
          item.name[lang] ||
          Object.values(item.name).find(Boolean) ||
          `${t("counter")} ${index + 1}`;
        const invalid =
          !!validateBenefits([], choices, references, [item]) ||
          value.some((other) => other !== item && other.key === item.key);
        return (
          <SortableEditorEntry
            key={item.id}
            {...entryProps(item, index)}
            title={title}
            summary={item.key}
            invalid={invalid}
          >
            <CounterEditor
              value={item}
              choices={choices}
              references={references}
              onChange={(next) => replace(index, next)}
            />
          </SortableEditorEntry>
        );
      })}
    </VStack>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  counter: { en: "Counter", it: "Contatore" },
  counters: { en: "Counters", it: "Contatori" },
  empty: { en: "No counters defined.", it: "Nessun contatore definito." },
};
