import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { translate } from "~/i18n/i18n-string";
import { useActiveSourceReferenceResources } from "~/models/catalogue/catalogue";
import Select from "~/ui/select";

//------------------------------------------------------------------------------
// Damage Type Select Props
//------------------------------------------------------------------------------

type DamageTypeSelectProps = {
  onChange: (id: string | undefined) => void;
  value?: string;
  withinDialog?: boolean;
};

//------------------------------------------------------------------------------
// Damage Type Select
//------------------------------------------------------------------------------

export default function DamageTypeSelect({ onChange, value, withinDialog }: DamageTypeSelectProps) {
  const { lang, t } = useI18nLangContext(labels);
  const resources = useActiveSourceReferenceResources();
  const options = resources
    .filter((resource) => resource.kind === "damage_type")
    .map((resource) => ({
      label: translate(resource.name, lang),
      value: resource.id,
    }))
    .sort((a, b) => a.label.localeCompare(b.label, lang));
  return (
    <Select.Enum
      aria-label={t("type")}
      minW={0}
      onValueChange={(id) => onChange(id === "inherit" ? undefined : id)}
      options={[{ label: t("inherit"), value: "inherit" }, ...options]}
      size="xs"
      value={value ?? "inherit"}
      withinDialog={withinDialog}
    />
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  inherit: { en: "Inherited", it: "Ereditato" },
  type: { en: "Damage Type", it: "Tipo di danno" },
};
