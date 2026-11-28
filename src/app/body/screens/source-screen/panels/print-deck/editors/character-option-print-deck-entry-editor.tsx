import { HStack } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { LocalizedCharacterOption } from "~/models/resources/character-options/localized-character-option";
import Field from "~/ui/field";
import Input from "~/ui/input";
import ResourcePrintDeckEntryEditor from "./resource-print-deck-entry-editor";
import type { PrintDeckEntryEditorProps } from "../print-deck-entry-editor-props";

//------------------------------------------------------------------------------
// Character Option Print Deck Entry Editor
//------------------------------------------------------------------------------

export default function CharacterOptionPrintDeckEntryEditor({
  localizedResource,
  onLocalizedResourceUpdate,
}: PrintDeckEntryEditorProps<LocalizedCharacterOption>) {
  const { t, ti } = useI18nLangContext(i18nContext);

  return (
    <ResourcePrintDeckEntryEditor
      localizedResource={localizedResource}
      onLocalizedResourceUpdate={onLocalizedResourceUpdate}
    >
      <HStack align="flex-start" gap={4}>
        <Field label={localizedResource.minimum_class_level.label}>
          <Input
            onValueChange={(value) =>
              onLocalizedResourceUpdate("minimum_class_level", {
                ...localizedResource.minimum_class_level,
                value,
                value_with_label: value ? ti("minimum_class_level_with_value", value) : "",
              })
            }
            value={localizedResource.minimum_class_level.value}
          />
        </Field>
        <Field label={localizedResource.cost.label}>
          <Input
            onValueChange={(value) => {
              const currency =
                localizedResource.character_option_type &&
                (Number(value) === 1
                  ? localizedResource.character_option_type.currency
                  : localizedResource.character_option_type.currency_plural ||
                    localizedResource.character_option_type.currency);
              onLocalizedResourceUpdate("cost", {
                ...localizedResource.cost,
                amount: value,
                value: value ? (currency ? ti("cost_with_currency", value, currency) : value) : "",
              });
            }}
            value={localizedResource.cost.amount}
          />
        </Field>
        <Field label={localizedResource.prerequisite.label}>
          <Input
            onValueChange={(value) =>
              onLocalizedResourceUpdate("prerequisite", {
                ...localizedResource.prerequisite,
                value,
              })
            }
            placeholder={t("prerequisite.placeholder")}
            value={localizedResource.prerequisite.value}
          />
        </Field>
      </HStack>
    </ResourcePrintDeckEntryEditor>
  );
}

//------------------------------------------------------------------------------
// I18n Context
//------------------------------------------------------------------------------

const i18nContext = {
  "minimum_class_level_with_value": {
    en: "Level <1>",
    it: "Livello <1>°",
  },
  "cost_with_currency": {
    en: "<1> <2>",
    it: "<1> <2>",
  },
  "prerequisite.placeholder": {
    en: "None",
    it: "Nessuno",
  },
};
