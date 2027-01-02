import { useMemo } from "react";
import z from "zod";
import { translate } from "~/i18n/i18n-string";
import { cmToDistanceValue } from "~/measures/distance";
import { heading } from "~/ui/rich-text-page";
import { formatNumber } from "~/utils/number";
import { nilUuid } from "~/utils/uuid";
import { useTranslateWeaponProperty } from "../../../types/weapon-property";
import { useTranslateWeaponType } from "../../../types/weapon-type";
import { damageTypeStore } from "../../damage-types/damage-type-store";
import {
  formatDescription,
  localizedFieldSchema,
  localizedResourceLinkSchema,
  localizeResourceText,
} from "../../localized-resource";
import { serializeResourceLink } from "../../resource-link";
import { weaponMasteryStore } from "../../weapon-masteries/weapon-mastery-store";
import { equipmentReferenceStore } from "../equipment-reference-store";
import {
  type EquipmentLocalizationContext,
  localizeEquipment,
  localizedEquipmentSchema,
  useEquipmentLocalizationContext,
} from "../localized-equipment";
import { type Weapon, weaponSchema } from "./weapon";
import type { WeaponMastery } from "../../weapon-masteries/weapon-mastery";

//------------------------------------------------------------------------------
// Weapon Mastery Resource
//------------------------------------------------------------------------------

const useWeaponMastery = weaponMasteryStore.useResource;
const useLocalizedDamageType = damageTypeStore.useLocalizedResource;

const useLocalizedEquipmentEntries = equipmentReferenceStore.useLocalizedEquipmentEntries;

//------------------------------------------------------------------------------
// Localized Weapon
//------------------------------------------------------------------------------

export const localizedWeaponSchema = localizedEquipmentSchema(
  weaponSchema,
  z.literal("weapon"),
).extend({
  ammunition: localizedFieldSchema.extend({
    resources: z.array(localizedResourceLinkSchema(z.enum(["armor", "item", "tool", "weapon"]))),
  }),
  damage: localizedFieldSchema,
  damage_line: z.string(),
  damage_type: localizedFieldSchema.extend({
    card_label: z.string(),
    resource: localizedResourceLinkSchema(z.literal("damage_type")).nullable(),
  }),
  damage_versatile: localizedFieldSchema,
  is_ranged: z.boolean(),
  is_melee: z.boolean(),
  mastery: localizedFieldSchema,
  properties: localizedFieldSchema,
  range: localizedFieldSchema,
  type: z.string(),
});

export type LocalizedWeapon = z.infer<typeof localizedWeaponSchema>;

//------------------------------------------------------------------------------
// Weapon Localization Context
//------------------------------------------------------------------------------

type WeaponLocalizationContext = EquipmentLocalizationContext & {
  localizedEquipmentEntries: ReturnType<
    typeof equipmentReferenceStore.useLocalizedEquipmentEntries
  >;
  damageType: ReturnType<typeof useLocalizedDamageType>;
  weaponMastery: WeaponMastery | undefined;
  translateWeaponProperty: ReturnType<typeof useTranslateWeaponProperty>;
  translateWeaponType: ReturnType<typeof useTranslateWeaponType>;
};

//------------------------------------------------------------------------------
// Use Weapon Localization Context
//------------------------------------------------------------------------------

export function useWeaponLocalizationContext(
  weapon: Weapon,
  related: Parameters<typeof useEquipmentLocalizationContext>[1],
): WeaponLocalizationContext {
  const context = useEquipmentLocalizationContext(weapon, related, i18nContext);
  const damageType = useLocalizedDamageType(weapon.damage_type ?? nilUuid);
  const weaponMastery = useWeaponMastery(weapon.mastery_id ?? nilUuid);
  const translateWeaponProperty = useTranslateWeaponProperty(context.lang);
  const translateWeaponType = useTranslateWeaponType(context.lang);
  const localizedEquipmentEntries = useLocalizedEquipmentEntries(context.lang);

  return useMemo(
    () => ({
      ...context,
      localizedEquipmentEntries,
      damageType,
      translateWeaponProperty,
      translateWeaponType,
      weaponMastery,
    }),
    [
      context,
      localizedEquipmentEntries,
      damageType,
      translateWeaponProperty,
      translateWeaponType,
      weaponMastery,
    ],
  );
}

//------------------------------------------------------------------------------
// Localize Weapon
//------------------------------------------------------------------------------

export function localizeWeapon(
  weapon: Weapon,
  context: WeaponLocalizationContext,
): LocalizedWeapon {
  const damageTypeName = context.damageType?.name ?? "";
  const damageTypeDisplayName = context.damageType?.display_name?.value || damageTypeName;
  const damageValue = context.damageType
    ? context.ti("damage_extended", weapon.damage, damageTypeDisplayName)
    : weapon.damage;
  const damageVersatileValue = weapon.damage_versatile
    ? context.damageType
      ? context.ti("damage_extended", weapon.damage_versatile, damageTypeDisplayName)
      : weapon.damage_versatile
    : "";
  const damageModifier = weapon.properties.includes("finesse")
    ? context.t("damage_modifier.dex_or_str")
    : !weapon.is_ranged || weapon.properties.includes("throw")
      ? context.t("damage_modifier.str")
      : context.t("damage_modifier.dex");
  const damageLine = weapon.damage_versatile
    ? `${weapon.damage} (${weapon.damage_versatile}) + ${damageModifier}`
    : `${weapon.damage} + ${damageModifier}`;
  const hasRange =
    (weapon.is_ranged || weapon.properties.includes("throw")) &&
    !!(weapon.range_long || weapon.range_short);
  const ms = cmToDistanceValue(weapon.range_short ?? 0, "m");
  const ml = cmToDistanceValue(weapon.range_long ?? 0, "m");
  const is = cmToDistanceValue(weapon.range_short ?? 0, "ft");
  const il = cmToDistanceValue(weapon.range_long ?? 0, "ft");
  const rangeValue =
    context.system === "metric"
      ? context.ti("range.m", `${formatNumber(ms, context.lang)}/${formatNumber(ml, context.lang)}`)
      : context.ti(
          "range.ft",
          `${formatNumber(is, context.lang)}/${formatNumber(il, context.lang)}`,
        );
  const ammunitionResources = weapon.ammunition_ids
    .flatMap((id) => {
      const equipment = context.localizedEquipmentEntries.find((entry) => entry.id === id);
      return equipment ? [equipment] : [];
    })
    .sort((a, b) => a.name.localeCompare(b.name, context.lang));
  const ammunitionValue = ammunitionResources.map(({ name }) => name).join(", ");
  const propertiesValue = weapon.properties
    .map(context.translateWeaponProperty)
    .sort((a, b) => a.localeCompare(b, context.lang))
    .join(", ");
  const mastery = context.weaponMastery;
  const masteryValue = mastery ? translate(mastery.name, context.lang) : "";
  const masteryDescription = mastery ? localizeResourceText(mastery.description, context) : "";
  const equipment = localizeEquipment(weapon, context);
  const type = context.translateWeaponType(weapon.type);

  return {
    ...equipment,
    descriptor: weapon.is_magic ? context.ti("subtitle.magic", type, equipment.rarity.value) : type,
    description: formatDescription(
      equipment.description,
      mastery
        ? context.ti(
            "mastery.details",
            serializeResourceLink(mastery, masteryValue),
            masteryDescription,
          )
        : "",
    ),

    ammunition: {
      label: context.t("ammunition"),
      resources: ammunitionResources,
      value: ammunitionValue,
    },
    damage: {
      label: context.t("damage"),
      value: damageValue,
    },
    damage_line: damageLine,
    damage_type: {
      label: context.t("damage.type"),
      card_label: context.damageType
        ? context.ti("damage.type.label", damageTypeDisplayName)
        : context.t("damage"),
      resource: context.damageType
        ? {
            id: context.damageType.id,
            kind: "damage_type",
            name: damageTypeName,
          }
        : null,
      value: damageTypeName,
    },
    damage_versatile: {
      label: context.t("versatile"),
      value: damageVersatileValue,
    },
    is_melee: weapon.is_melee,
    is_ranged: weapon.is_ranged,
    mastery: {
      label: context.t("mastery"),
      value: masteryValue,
    },
    properties: {
      label: context.tp("properties", weapon.properties.length),
      value: propertiesValue,
    },
    range: {
      label: context.t("range"),
      value: hasRange ? rangeValue : "",
    },
    type,
  };
}

//------------------------------------------------------------------------------
// I18n Context
//------------------------------------------------------------------------------

const i18nContext = {
  "ammunition": {
    en: "Ammunition",
    it: "Munizioni",
  },
  "damage": {
    en: "Damage",
    it: "Danni",
  },
  "damage.type": {
    en: "Damage Type",
    it: "Tipo di Danno",
  },
  "damage.type.label": {
    en: "<1> Damage",
    it: "Danni <1>",
  },
  "damage_extended": {
    en: "<1> <2>", // 1 = damage value, 2 = damage type
    it: "<1> <2>", // 1 = damage value, 2 = damage type
  },
  "damage_modifier.dex": {
    en: "Dex. mod.",
    it: "mod. Des.",
  },
  "damage_modifier.dex_or_str": {
    en: "Dex./Str. mod.",
    it: "mod. Des./For.",
  },
  "damage_modifier.str": {
    en: "Str. mod.",
    it: "mod. For.",
  },
  "mastery": {
    en: "Mastery",
    it: "Padronanza",
  },
  "mastery.details": {
    en: `${heading("Weapon Mastery: <1>")}\r<2>`, // 1 = mastery, 2 = ruling
    it: `${heading("Padronanza: <1>")}\r<2>`, // 1 = mastery, 2 = ruling
  },
  "properties.ammunition": {
    en: "<1> (<2>, <3>)", // 1 = property label, 2 = value, 3 = ammunition
    it: "<1> (<2>, <3>)", // 1 = property label, 2 = value, 3 = ammunition
  },
  "properties.throw": {
    en: "<1> (<2>)", // 1 = property label, 2 = value
    it: "<1> (<2>)", // 1 = property label, 2 = value
  },
  "properties.versatile": {
    en: "<1> (<2>)", // 1 = property label, 2 = value
    it: "<1> (<2>)", // 1 = property label, 2 = value
  },
  "properties/*": {
    en: "Properties",
    it: "Proprietà",
  },
  "properties/1": {
    en: "Property",
    it: "Proprietà",
  },
  "range": {
    en: "Range",
    it: "Gittata",
  },
  "range.ft": {
    en: "<1> ft", // 1 = range
    it: "<1> ft", // 1 = range
  },
  "range.m": {
    en: "<1> m", // 1 = range
    it: "<1> m", // 1 = range
  },
  "subtitle.magic": {
    en: "<1>, Magic, <2>", // 1 = type, 2 = rarity
    it: "<1> Magica, <2>", // 1 = type, 2 = rarity
  },
  "versatile": {
    en: "Two-Handed Damage",
    it: "Danni a Due Mani",
  },
};
