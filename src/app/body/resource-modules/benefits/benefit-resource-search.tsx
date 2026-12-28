import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import Search from "~/ui/search";
import { normalizeString } from "~/utils/string";

//------------------------------------------------------------------------------
// Benefit Resource Search Props
//------------------------------------------------------------------------------

type BenefitResourceSearchProps = {
  disabled?: boolean;
  label: string;
  onChange: (id: string) => void;
  options: { label: string; value: string }[];
  value: string;
};

//------------------------------------------------------------------------------
// Benefit Resource Search
//------------------------------------------------------------------------------

export default function BenefitResourceSearch({
  disabled,
  label,
  onChange,
  options,
  value,
}: BenefitResourceSearchProps) {
  const { t } = useI18nLangContext(labels);
  return (
    <Search
      aria-label={label}
      disabled={disabled}
      emptyLabel={t("empty")}
      flex={1}
      invalid={!value || !options.some((o) => o.value === value)}
      minW={0}
      onFilter={(item, query) => normalizeString(item.label).includes(normalizeString(query))}
      onValueChange={(id) => onChange(id ?? "")}
      options={options}
      placeholder={t("search")}
      size="xs"
      value={value}
      withinDialog
    />
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  empty: { en: "No results", it: "Nessun risultato" },
  search: { en: "Search...", it: "Cerca..." },
};
