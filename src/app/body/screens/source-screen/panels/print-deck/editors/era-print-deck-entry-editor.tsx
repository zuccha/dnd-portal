import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { LocalizedEra } from "~/models/resources/eras/localized-era";
import Field from "~/ui/field";
import Input from "~/ui/input";
import ResourcePrintDeckEntryEditor from "./resource-print-deck-entry-editor";
import type { PrintDeckEntryEditorProps } from "../print-deck-entry-editor-props";

//------------------------------------------------------------------------------
// Era Print Deck Entry Editor Props
//------------------------------------------------------------------------------

type EraPrintDeckEntryEditorProps = PrintDeckEntryEditorProps<LocalizedEra>;

//------------------------------------------------------------------------------
// Era Print Deck Entry Editor
//------------------------------------------------------------------------------

export default function EraPrintDeckEntryEditor({
  localizedResource,
  onLocalizedResourceUpdate,
}: EraPrintDeckEntryEditorProps) {
  const { t } = useI18nLangContext(i18nContext);
  const { number } = localizedResource;

  return (
    <ResourcePrintDeckEntryEditor
      localizedResource={localizedResource}
      onLocalizedResourceUpdate={onLocalizedResourceUpdate}
    >
      <Field label={t("number")}>
        <Input
          onValueChange={(value) => onLocalizedResourceUpdate("number", { ...number, value })}
          placeholder={t("number.placeholder")}
          value={number.value}
        />
      </Field>
    </ResourcePrintDeckEntryEditor>
  );
}

//------------------------------------------------------------------------------
// I18n Context
//------------------------------------------------------------------------------

const i18nContext = {
  "number": { en: "Era Number", it: "Numero dell'epoca" },
  "number.placeholder": { en: "E.g. 1", it: "Es. 1" },
};
