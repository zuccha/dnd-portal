import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { I18nString } from "~/i18n/i18n-string";
import Input from "~/ui/input";
import { useResourceEditorLang } from "../resource-editor-language-context";

//------------------------------------------------------------------------------
// Circumstance Input Props
//------------------------------------------------------------------------------

type CircumstanceInputProps = { onChange: (value?: I18nString) => void; value?: I18nString };

//------------------------------------------------------------------------------
// Circumstance Input
//------------------------------------------------------------------------------

export default function CircumstanceInput({ onChange, value }: CircumstanceInputProps) {
  const { lang } = useResourceEditorLang();
  const { t } = useI18nLangContext(labels);
  return (
    <Input
      size="xs"
      bgColor="bg.info"
      aria-label={t("circumstance")}
      placeholder={t("circumstance")}
      value={value?.[lang] ?? ""}
      onValueChange={(text) => {
        const next = { ...value };
        if (text) next[lang] = text;
        else delete next[lang];
        onChange(Object.keys(next).length ? next : undefined);
      }}
    />
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = { circumstance: { en: "Circumstance (optional)", it: "Circostanza (facoltativa)" } };
