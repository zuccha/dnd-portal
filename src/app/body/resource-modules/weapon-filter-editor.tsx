import { Grid } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { WeaponFilter } from "~/models/resources/equipment/weapons/weapon-filter";
import { useWeaponPropertyOptions } from "~/models/types/weapon-property";
import { useWeaponTypeOptions } from "~/models/types/weapon-type";
import Select from "~/ui/select";

//------------------------------------------------------------------------------
// Weapon Filter Editor Props
//------------------------------------------------------------------------------

type WeaponFilterEditorProps = {
  size?: "xs" | "sm" | "md";
  value: WeaponFilter;
  onChange: (value: WeaponFilter) => void;
};

//------------------------------------------------------------------------------
// Weapon Filter Editor
//------------------------------------------------------------------------------

export default function WeaponFilterEditor({
  size = "md",
  value,
  onChange,
}: WeaponFilterEditorProps) {
  const { t } = useI18nLangContext(labels);
  const types = useWeaponTypeOptions();
  const properties = useWeaponPropertyOptions();
  return (
    <Grid templateColumns="repeat(2,minmax(0,1fr))" gap={1} flex={1} minW={0}>
      <Select.Enum
        withinDialog
        size={size}
        minW={0}
        aria-label={t("category")}
        options={[{ label: t("all"), value: "all" as const }, ...types]}
        value={value.category ?? "all"}
        onValueChange={(category) =>
          onChange({ ...value, category: category === "all" ? undefined : category })
        }
      />
      <Select.Enum
        withinDialog
        multiple
        size={size}
        minW={0}
        aria-label={t("properties")}
        placeholder={t("properties")}
        options={properties}
        value={value.properties_any}
        aria-invalid={!value.properties_any.length}
        onValueChange={(properties_any) => onChange({ ...value, properties_any })}
      />
    </Grid>
  );
}

//------------------------------------------------------------------------------
// Labels
//------------------------------------------------------------------------------

const labels = {
  all: { en: "All categories", it: "Tutte le categorie" },
  category: { en: "Category", it: "Categoria" },
  properties: { en: "Any of these properties", it: "Una di queste proprietà" },
};
