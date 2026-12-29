import { HStack, Input as NumberInput, Text, VStack } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { Choice } from "~/models/character-sheets/choices/schema";
import Input from "~/ui/input";
import RichTextTextareaField from "~/ui/rich-text-textarea-field";
import { useResourceEditorLang } from "../resource-editor-language-context";
import ChoiceOptionSelector from "./choice-option-selector";
import ChoiceSourcesEditor from "./choice-sources-editor";
import FormulaInput from "./formula-input";

//------------------------------------------------------------------------------
// Choice Editor Props
//------------------------------------------------------------------------------

type ChoiceEditorProps = {
  choices: Choice[];
  index: number;
  value: Choice;
  onChange: (next: Choice) => void;
};

//------------------------------------------------------------------------------
// Choice Editor
//------------------------------------------------------------------------------

export default function ChoiceEditor({
  choices: value,
  index,
  value: c,
  onChange: update,
}: ChoiceEditorProps) {
  const { condition, count, description, id, key, name } = c;
  const { lang } = useResourceEditorLang();
  const { t } = useI18nLangContext(labels);
  return (
    <VStack gap={1.5} align="stretch">
      <HStack gap={1}>
        <Input
          size="xs"
          bg="bg.info"
          placeholder={t("name")}
          value={name[lang] ?? ""}
          onValueChange={(v) => update({ ...c, name: { ...name, [lang]: v } })}
        />
        <Input
          size="xs"
          placeholder={t("key")}
          value={key}
          aria-invalid={
            !/^[a-zA-Z_]\w*$/.test(key) ||
            value.some((other) => other.id !== id && other.key === key)
          }
          onValueChange={(key) => update({ ...c, key })}
        />
      </HStack>
      <HStack gap={1}>
        <ChoiceOptionSelector
          choices={value.slice(0, index)}
          value={c.requires_option}
          onChange={(requires_option) => update({ ...c, requires_option })}
        />
        <Text fontSize="xs">{t("count")}</Text>
        <NumberInput
          type="number"
          min={1}
          w={16}
          flexShrink={0}
          size="xs"
          aria-label={t("count")}
          value={count || ""}
          onChange={(e) => update({ ...c, count: Number(e.target.value) })}
        />
      </HStack>
      <RichTextTextareaField
        label={null}
        aria-label={t("description")}
        rows={4}
        size="xs"
        bg="bg.info"
        placeholder={t("description")}
        value={description[lang] ?? ""}
        onValueChange={(v) => update({ ...c, description: { ...description, [lang]: v } })}
      />
      <FormulaInput
        resultType="boolean"
        size="xs"
        placeholder={t("condition")}
        value={condition ?? ""}
        onValueChange={(v) => update({ ...c, condition: v || undefined })}
      />
      <ChoiceSourcesEditor
        count={count}
        value={c.sources}
        onChange={(sources) => update({ ...c, sources })}
      />
    </VStack>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  condition: { en: "Condition (optional)", it: "Condizione (facoltativa)" },
  count: { en: "Count", it: "Quantità" },
  description: { en: "Description", it: "Descrizione" },
  key: { en: "Key", it: "Chiave" },
  name: { en: "Choice name", it: "Nome della scelta" },
};
