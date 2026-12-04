import z from "zod";
import {
  localizeResource,
  localizedResourceSchema,
  useResourceLocalizationContext,
  type ResourceLocalizationContext,
  localizeResourceText,
} from "../localized-resource";
import { weaponMasterySchema, type WeaponMastery } from "./weapon-mastery";

//------------------------------------------------------------------------------
// Localized Weapon Mastery
//------------------------------------------------------------------------------

export const localizedWeaponMasterySchema = localizedResourceSchema(
  weaponMasterySchema,
  z.literal("weapon_mastery"),
);

export type LocalizedWeaponMastery = z.infer<typeof localizedWeaponMasterySchema>;

//------------------------------------------------------------------------------
// Use Weapon Mastery Localization Context
//------------------------------------------------------------------------------

export function useWeaponMasteryLocalizationContext(): ResourceLocalizationContext {
  return useResourceLocalizationContext(i18nContext);
}

//------------------------------------------------------------------------------
// Localize Weapon Mastery
//------------------------------------------------------------------------------

export function localizeWeaponMastery(
  mastery: WeaponMastery,
  context: ResourceLocalizationContext,
): LocalizedWeaponMastery {
  return {
    ...localizeResource(mastery, context),
    description: localizeResourceText(mastery.description, context),
    descriptor: context.t("weapon_mastery"),
  };
}

const i18nContext = {
  weapon_mastery: { en: "Weapon Mastery", it: "Padronanza d'Armi" },
};
