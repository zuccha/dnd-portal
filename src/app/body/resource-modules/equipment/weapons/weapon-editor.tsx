import { HStack } from "@chakra-ui/react";
import { damageTypeStore } from "~/models/resources/damage-types/damage-type-store";
import { equipmentReferenceStore } from "~/models/resources/equipment/equipment-reference-store";
import type { Weapon } from "~/models/resources/equipment/weapons/weapon";
import type { WeaponFormData } from "~/models/resources/equipment/weapons/weapon-form";
import { weaponModifierStore } from "~/models/resources/modifiers/equipment/weapons/weapon-modifier-store";
import { weaponMasteryStore } from "~/models/resources/weapon-masteries/weapon-mastery-store";
import { useWeaponPropertyOptions } from "~/models/types/weapon-property";
import { useWeaponTypeOptions } from "~/models/types/weapon-type";
import type { Form } from "~/utils/form";
import {
  createDistanceInputField,
  createInputField,
  createMultipleSelectEnumField,
  createResourceSearchField,
  createSingleResourceField,
  createSelectEnumField,
  createSwitchField,
} from "../../resource-editor-form";
import { createEquipmentEditor } from "../equipment-editor";

//------------------------------------------------------------------------------
// Weapon Editor
//------------------------------------------------------------------------------

export type WeaponEditorProps = {
  resource: Weapon;
  sourceId: string;
};

//------------------------------------------------------------------------------
// Weapon Mastery Options
//------------------------------------------------------------------------------

const useWeaponMasteryOptions = weaponMasteryStore.useResourceOptions;

//------------------------------------------------------------------------------
// Create Weapon Editor
//------------------------------------------------------------------------------

export function createWeaponEditor(form: Form<WeaponFormData>) {
  //----------------------------------------------------------------------------
  // Equipment Editor
  //----------------------------------------------------------------------------

  const EquipmentEditor = createEquipmentEditor(form, weaponModifierStore);

  //----------------------------------------------------------------------------
  // Ammunition Ids
  //----------------------------------------------------------------------------

  const AmmunitionIdsField = createResourceSearchField({
    i18nContext: {
      label: { en: "Ammunition", it: "Munizione" },
      placeholder: { en: "None", it: "Nessuna" },
    },
    useField: form.createUseField("ammunition_ids"),
    useOptions: equipmentReferenceStore.useResourceOptions,
  });

  //----------------------------------------------------------------------------
  // Damage
  //----------------------------------------------------------------------------

  const DamageField = createInputField({
    i18nContext: {
      label: { en: "Damage", it: "Danni" },
      placeholder: { en: "None", it: "Nessuno" },
    },
    i18nContextExtra: {
      "error.empty": {
        en: "Damage cannot be empty",
        it: "I danni non possono essere vuoti",
      },
    },
    useField: form.createUseField("damage", (damage) => (damage ? undefined : "error.empty")),
  });

  const DamageVersatileField = createInputField({
    i18nContext: {
      label: { en: "Versatile Damage", it: "Danni Versatili" },
      placeholder: { en: "None", it: "Nessuno" },
    },
    useField: form.createUseField("damage_versatile"),
  });

  const DamageTypeField = createSingleResourceField({
    i18nContext: {
      label: { en: "Damage Type", it: "Tipo di Danno" },
      placeholder: { en: "Search damage types", it: "Cerca tipi di danno" },
    },
    useField: form.createUseField("damage_type"),
    useOptions: damageTypeStore.useResourceOptions,
  });

  //----------------------------------------------------------------------------
  // Mastery
  //----------------------------------------------------------------------------

  const MasteryField = createSingleResourceField({
    i18nContext: {
      label: { en: "Mastery", it: "Padronanza" },
      placeholder: { en: "Search masteries", it: "Cerca padronanze" },
    },
    useField: form.createUseField("mastery_id"),
    useOptions: useWeaponMasteryOptions,
  });

  //----------------------------------------------------------------------------
  // Melee
  //----------------------------------------------------------------------------

  const MeleeField = createSwitchField({
    i18nContext: { label: { en: "Melee", it: "Mischia" } },
    useField: form.createUseField("is_melee"),
  });

  //------------------------------------------------------------------------------
  // Properties
  //------------------------------------------------------------------------------

  const usePropertiesField = form.createUseField("properties");

  const PropertiesField = createMultipleSelectEnumField({
    i18nContext: {
      label: { en: "Properties", it: "Proprietà" },
      placeholder: { en: "None", it: "Nessuna" },
    },
    useField: usePropertiesField,
    useOptions: useWeaponPropertyOptions,
  });

  //----------------------------------------------------------------------------
  // Range
  //----------------------------------------------------------------------------

  const useRangedField = form.createUseField("is_ranged");

  const RangedField = createSwitchField({
    i18nContext: { label: { en: "Ranged", it: "A distanza" } },
    useField: useRangedField,
  });

  const RangeShortField = createDistanceInputField({
    i18nContext: { label: { en: "Short Range", it: "Gittata Corta" } },
    useField: form.createUseField("range_short"),
  });

  const RangeLongField = createDistanceInputField({
    i18nContext: { label: { en: "Long Range", it: "Gittata Lunga" } },
    useField: form.createUseField("range_long"),
  });

  //----------------------------------------------------------------------------
  // Type
  //----------------------------------------------------------------------------

  const TypeField = createSelectEnumField({
    i18nContext: { label: { en: "Type", it: "Tipo" } },
    useField: form.createUseField("type"),
    useOptions: useWeaponTypeOptions,
  });

  //----------------------------------------------------------------------------
  // Weapon Editor
  //----------------------------------------------------------------------------

  return function WeaponEditor({ resource, sourceId }: WeaponEditorProps) {
    const { value: ranged } = useRangedField(resource.is_ranged);
    const { value: properties } = usePropertiesField(resource.properties);

    return (
      <EquipmentEditor resource={resource} sourceId={sourceId}>
        <HStack align="flex-start" gap={4}>
          <TypeField defaultValue={resource.type} />
          <PropertiesField defaultValue={resource.properties} />
          <MasteryField defaultValue={resource.mastery_id} sourceId={sourceId} />
        </HStack>

        <HStack align="flex-start" gap={4}>
          <DamageField defaultValue={resource.damage} />
          <DamageVersatileField
            defaultValue={resource.damage_versatile ?? ""}
            hidden={!properties.includes("versatile")}
          />
          <DamageTypeField defaultValue={resource.damage_type} sourceId={sourceId} />
          <AmmunitionIdsField
            defaultValue={resource.ammunition_ids}
            hidden={!properties.includes("ammunition")}
            sourceId={sourceId}
          />
        </HStack>

        <HStack gap={8}>
          <MeleeField defaultValue={resource.is_melee} />
          <RangedField defaultValue={resource.is_ranged} />
        </HStack>

        <HStack align="flex-start" gap={4} hidden={!ranged && !properties.includes("throw")}>
          <RangeShortField defaultValue={resource.range_short ?? 0} />
          <RangeLongField defaultValue={resource.range_long ?? 0} />
        </HStack>
      </EquipmentEditor>
    );
  };
}
