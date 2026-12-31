import { HStack } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { EquipmentUsage } from "~/models/resources/equipment/equipment-usage";
import { type EquipmentArea, useEquipmentAreaOptions } from "~/models/types/equipment-area";
import Field from "~/ui/field";
import Select from "~/ui/select";
import type { Form } from "~/utils/form";
import { createNumberInputField } from "../resource-editor-form";

//------------------------------------------------------------------------------
// Equipment Usage Editor
//------------------------------------------------------------------------------

export function createEquipmentUsageEditor<T extends EquipmentUsage>(form: Form<T>) {
  //------------------------------------------------------------------------------
  // Equipment Area
  //------------------------------------------------------------------------------

  const useArea = form.createUseField("equipment_area");

  //------------------------------------------------------------------------------
  // Equipment Cost
  //------------------------------------------------------------------------------

  const CostField = createNumberInputField({
    i18nContext: { label: { en: "Slots occupied", it: "Posti occupati" } },
    inputProps: { min: 1 },
    useField: form.createUseField("equipment_cost"),
  });

  //------------------------------------------------------------------------------
  // Equipment Usage Editor
  //------------------------------------------------------------------------------

  return function EquipmentUsageEditor({ resource }: { resource: EquipmentUsage }) {
    const { t } = useI18nLangContext(labels);
    const options = useEquipmentAreaOptions();
    const { disabled, onValueChange, value } = useArea(resource.equipment_area);
    return (
      <HStack align="flex-start" gap={4} w="full">
        <Field flex={1} label={t("area")}>
          <Select.Enum<EquipmentArea | "none">
            aria-label={t("area")}
            disabled={disabled}
            options={[{ label: t("none"), value: "none" }, ...options]}
            value={value ?? "none"}
            onValueChange={(v) => onValueChange(v === "none" ? null : v)}
          />
        </Field>
        {value && <CostField defaultValue={resource.equipment_cost} flex={1} />}
      </HStack>
    );
  };
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  area: { en: "Equipment area", it: "Area di equipaggiamento" },
  none: { en: "None", it: "Nessuna" },
};
