import { Input, SimpleGrid, VStack } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { costToCp, cpToCostValue } from "~/measures/cost";
import { type Currency } from "~/models/character-sheets/contributions/currencies";
import CostInput from "~/ui/cost-input";
import WeightInput from "~/ui/weight-input";

//------------------------------------------------------------------------------
// Currency Form Props
//------------------------------------------------------------------------------

type CurrencyFormProps = {
  currency: Currency;
  editorLang: string;
  onChange: (value: Currency) => void;
};

//------------------------------------------------------------------------------
// Currency Form
//------------------------------------------------------------------------------

export default function CurrencyForm({ currency, editorLang, onChange }: CurrencyFormProps) {
  const { t } = useI18nLangContext(labels);
  const { name, abbreviation, color, value_gp: value, weight_g: weight } = currency;
  return (
    <VStack align="stretch" gap={2}>
      <SimpleGrid templateColumns="minmax(0,2fr) minmax(0,1fr) auto" alignItems="end" gap={3}>
        <Input
          size="xs"
          aria-label={t("name")}
          placeholder={t("name")}
          bgColor="bg.info"
          aria-invalid={!Object.values(name).some((v) => v?.trim())}
          value={name[editorLang] ?? ""}
          onChange={(e) =>
            onChange({ ...currency, name: { ...name, [editorLang]: e.target.value } })
          }
        />
        <Input
          size="xs"
          aria-label={t("abbreviation")}
          placeholder={t("abbreviation")}
          bgColor="bg.info"
          aria-invalid={!Object.values(abbreviation).some((v) => v?.trim())}
          value={abbreviation[editorLang] ?? ""}
          onChange={(e) =>
            onChange({
              ...currency,
              abbreviation: { ...abbreviation, [editorLang]: e.target.value },
            })
          }
        />
        <Input
          type="color"
          p={1}
          w={14}
          size="xs"
          cursor="pointer"
          aria-label={t("color")}
          value={color}
          onChange={(e) => onChange({ ...currency, color: e.target.value })}
        />
      </SimpleGrid>
      <SimpleGrid columns={2} gap={3}>
        <CostInput
          size="xs"
          w="full"
          aria-label={t("value")}
          aria-invalid={value <= 0}
          value={costToCp({ unit: "gp", value })}
          onValueChange={(cp) => onChange({ ...currency, value_gp: cpToCostValue(cp, "gp") })}
        />
        <WeightInput
          size="xs"
          w="full"
          aria-label={t("weight")}
          aria-invalid={weight < 0}
          value={weight}
          onValueChange={(weight_g) => onChange({ ...currency, weight_g })}
        />
      </SimpleGrid>
    </VStack>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  abbreviation: { en: "Abbreviation", it: "Abbreviazione" },
  color: { en: "Color", it: "Colore" },
  name: { en: "Name", it: "Nome" },
  value: { en: "Unit value", it: "Valore unitario" },
  weight: { en: "Unit weight", it: "Peso unitario" },
};
