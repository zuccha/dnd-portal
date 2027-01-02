import { Button, HStack, Text, VStack } from "@chakra-ui/react";
import { PlusIcon } from "lucide-react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { Benefit, Counter } from "~/models/character-sheets/benefit";
import { counterReferences } from "~/models/character-sheets/benefits/counters";
import type { Choice } from "~/models/character-sheets/choices/schema";
import { explicitOptions } from "~/models/character-sheets/choices/sources";
import type { FormulaReferences } from "~/models/character-sheets/formula";
import { createUuid } from "~/utils/uuid";
import { useResourceEditorLang } from "../resource-editor-language-context";
import BenefitEditor from "./benefit-editor";
import SortableEditorEntry from "./sortable-editor-entry";
import { useEditorList } from "./use-editor-list";

//------------------------------------------------------------------------------
// Benefits Editor Props
//------------------------------------------------------------------------------

type BenefitsEditorProps = {
  choices: Choice[];
  counters: Counter[];
  allowSelf?: boolean;
  references?: FormulaReferences;
  onChange: (next: Benefit[]) => void;
  value: Benefit[];
};

//------------------------------------------------------------------------------
// Benefits Editor
//------------------------------------------------------------------------------

export default function BenefitsEditor({
  choices,
  counters,
  allowSelf,
  references,
  value,
  onChange,
}: BenefitsEditorProps) {
  const { lang } = useResourceEditorLang();
  const { t } = useI18nLangContext(i18nContext);
  const { add, entryProps, replace } = useEditorList(value, onChange);
  return (
    <VStack align="stretch" gap={1}>
      <HStack justify="space-between">
        <Text fontSize="sm" fontWeight="medium">
          {t("benefits")}
        </Text>
        <HStack gap={1} h={0}>
          <Button
            size="2xs"
            variant="ghost"
            onClick={() => add({ contributions: [], description: {}, id: createUuid(), name: {} })}
          >
            <PlusIcon />
            {t("benefit")}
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
          `${t("benefit")} ${index + 1}`;
        const { activation, contributions, group } = item;
        const parent = choices.find((c) => c.id === group?.choice_id);
        const option = parent
          ? explicitOptions(parent).find((o) => o.id === group?.option_id)
          : undefined;
        const invalid = !!group && !option;
        const summary =
          parent && option
            ? `${parent.name[lang] || Object.values(parent.name).find(Boolean) || parent.key}: ${option.name[lang] || Object.values(option.name).find(Boolean) || option.key}`
            : contributions.length
              ? `${t("effects")}: ${contributions.length}`
              : activation
                ? t("usable")
                : t("text_only");
        return (
          <SortableEditorEntry
            key={item.id}
            {...entryProps(item, index)}
            title={title}
            summary={summary}
            invalid={invalid}
          >
            <BenefitEditor
              allowSelf={allowSelf}
              references={counterReferences(counters, references)}
              counters={counters}
              choices={choices}
              value={item}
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
  empty: { en: "No benefits defined.", it: "Nessun beneficio definito." },
  benefit: { en: "Benefit", it: "Beneficio" },
  benefits: { en: "Benefits", it: "Benefici" },
  effects: { en: "Contributions", it: "Contributi" },
  usable: { en: "Usable", it: "Utilizzabile" },
  text_only: { en: "Text only", it: "Solo testo" },
};
