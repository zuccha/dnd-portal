import { HStack, Text, VStack } from "@chakra-ui/react";
import { PlusIcon, XIcon } from "lucide-react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { Benefit } from "~/models/character-sheets/benefit";
import type { Choice } from "~/models/character-sheets/choices/schema";
import { isValidFormula } from "~/models/character-sheets/validate-benefits";
import IconButton from "~/ui/icon-button";
import RichTextTextareaField from "~/ui/rich-text-textarea-field";
import { useResourceEditorLang } from "../resource-editor-language-context";
import FormulaInput from "./formula-input";

//------------------------------------------------------------------------------
// Description Variants Editor Props
//------------------------------------------------------------------------------

type DescriptionVariantsEditorProps = {
  choices: Choice[];
  value: NonNullable<Benefit["description_variants"]>;
  onChange: (value: NonNullable<Benefit["description_variants"]>) => void;
};

//------------------------------------------------------------------------------
// Description Variants Editor
//------------------------------------------------------------------------------

export default function DescriptionVariantsEditor({
  choices,
  value,
  onChange,
}: DescriptionVariantsEditorProps) {
  const { lang } = useResourceEditorLang();
  const { t } = useI18nLangContext(i18nContext);
  return (
    <>
      <HStack justify="space-between" minH={6}>
        <Text fontSize="xs" fontWeight="semibold" lineHeight="short">
          {t("variants")}
        </Text>
        <IconButton
          Icon={PlusIcon}
          label={t("variants")}
          size="xs"
          variant="ghost"
          onClick={() => onChange([...value, { condition: "", description: {} }])}
        />
      </HStack>
      <VStack align="stretch" gap={1.5} mt={-1.5}>
        {!value.length && (
          <Text color="fg.muted" fontSize="xs">
            {t("empty_variants")}
          </Text>
        )}
        {value.map((variant, i, variants) => {
          const edit = (patch: Partial<typeof variant>) =>
            onChange(variants.map((v, j) => (i === j ? { ...v, ...patch } : v)));
          return (
            <VStack key={i} align="stretch">
              <HStack>
                <FormulaInput
                  resultType="boolean"
                  size="xs"
                  placeholder={t("required")}
                  aria-invalid={
                    !variant.condition || !isValidFormula(variant.condition, "boolean", choices)
                  }
                  value={variant.condition}
                  onValueChange={(condition) => edit({ condition })}
                />
                <IconButton
                  Icon={XIcon}
                  label={t("remove")}
                  size="xs"
                  variant="ghost"
                  onClick={() => onChange(variants.filter((_, j) => j !== i))}
                />
              </HStack>
              <RichTextTextareaField
                bgColor="bg.info"
                label=""
                placeholder={t("placeholder")}
                rows={3}
                size="xs"
                value={variant.description[lang] ?? ""}
                onValueChange={(text) =>
                  edit({ description: { ...variant.description, [lang]: text } })
                }
              />
            </VStack>
          );
        })}
      </VStack>
    </>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  variants: { en: "Description variants", it: "Varianti della descrizione" },
  empty_variants: {
    en: "No description variants defined.",
    it: "Nessuna variante della descrizione definita.",
  },
  required: { en: "Condition", it: "Condizione" },
  placeholder: {
    en: "Describe the benefit and when it applies",
    it: "Descrivi il beneficio e quando si applica",
  },
  remove: { en: "Remove entry", it: "Rimuovi voce" },
};
