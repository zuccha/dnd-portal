import { Input, Field } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { Currency } from "~/models/character-sheets/contributions/currencies";

//------------------------------------------------------------------------------
// Currency Fields Props
//------------------------------------------------------------------------------

type CurrencyFieldsProps = {
  lang: string;
  onChange: (currency: Currency) => void;
  value: Currency;
};

//------------------------------------------------------------------------------
// Currency Fields
//------------------------------------------------------------------------------

export default function CurrencyFields({ lang, onChange, value }: CurrencyFieldsProps) {
  const { t } = useI18nLangContext(labels);
  return (
    <>
      {(["name", "abbreviation"] as const).map((key) => (
        <Field.Root key={key}>
          <Field.Label fontSize="xs">{t(key)}</Field.Label>
          <Input
            size="xs"
            bg="bg.info"
            value={value[key][lang] ?? ""}
            onChange={(e) =>
              onChange({ ...value, [key]: { ...value[key], [lang]: e.target.value } })
            }
          />
        </Field.Root>
      ))}
      {(["value_gp", "weight_g"] as const).map((key) => (
        <Field.Root key={key} invalid={value[key] < 0 || (key === "value_gp" && value[key] === 0)}>
          <Field.Label fontSize="xs">{t(key)}</Field.Label>
          <Input
            size="xs"
            type="number"
            step="any"
            value={Number.isFinite(value[key]) ? value[key] : ""}
            onChange={(e) => onChange({ ...value, [key]: e.target.valueAsNumber })}
          />
        </Field.Root>
      ))}
      <Field.Root>
        <Field.Label fontSize="xs">{t("color")}</Field.Label>
        <Input
          type="color"
          size="xs"
          cursor="pointer"
          value={value.color}
          onChange={(e) => onChange({ ...value, color: e.target.value })}
        />
      </Field.Root>
    </>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  abbreviation: { en: "Abbreviation", it: "Sigla" },
  color: { en: "Color", it: "Colore" },
  name: { en: "Name", it: "Nome" },
  value_gp: { en: "Value (GP)", it: "Valore (MO)" },
  weight_g: { en: "Weight (g)", it: "Peso (g)" },
};
