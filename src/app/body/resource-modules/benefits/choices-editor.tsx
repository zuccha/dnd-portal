import { Button, HStack, Text, VStack } from "@chakra-ui/react";
import { PlusIcon } from "lucide-react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { validChoice } from "~/models/character-sheets/choices/references";
import type { Choice } from "~/models/character-sheets/choices/schema";
import { createUuid } from "~/utils/uuid";
import { useResourceEditorLang } from "../resource-editor-language-context";
import ChoiceEditor from "./choice-editor";
import SortableEditorEntry from "./sortable-editor-entry";
import { useEditorList } from "./use-editor-list";

//------------------------------------------------------------------------------
// Choices Editor Props
//------------------------------------------------------------------------------

type ChoicesEditorProps = { onChange: (next: Choice[]) => void; value: Choice[] };

//------------------------------------------------------------------------------
// Choices Editor
//------------------------------------------------------------------------------

export default function ChoicesEditor({ value, onChange }: ChoicesEditorProps) {
  const { lang } = useResourceEditorLang();
  const { t } = useI18nLangContext(i18nContext);
  const { add, entryProps, replace } = useEditorList(value, onChange);
  return (
    <VStack align="stretch" gap={1}>
      <HStack justify="space-between">
        <Text fontSize="sm" fontWeight="medium">
          {t("choices")}
        </Text>
        <HStack gap={1} h={0}>
          <Button
            size="2xs"
            variant="ghost"
            onClick={() =>
              add({
                count: 1,
                description: {},
                fields: [],
                id: createUuid(),
                key: "",
                name: {},
                options: [],
                type: "explicit",
              })
            }
          >
            <PlusIcon />
            {t("choice")}
          </Button>
        </HStack>
      </HStack>
      {value.length === 0 && (
        <Text color="fg.muted" fontSize="xs">
          {t("empty")}
        </Text>
      )}
      {value.map((item, index) => {
        const title = item.name[lang] || Object.values(item.name).find(Boolean) || t("choice");
        const invalid = !validChoice(item, value.slice(0, index));
        const summary = `#${item.key}`;
        return (
          <SortableEditorEntry
            key={item.id}
            {...entryProps(item, index)}
            title={title}
            summary={summary}
            invalid={invalid}
          >
            <ChoiceEditor
              choices={value}
              index={index}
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
  empty: { en: "No choices defined.", it: "Nessuna scelta definita." },
  choice: { en: "Choice", it: "Scelta" },
  choices: { en: "Choices", it: "Scelte" },
};
