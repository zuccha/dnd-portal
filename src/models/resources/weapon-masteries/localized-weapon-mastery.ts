import z from "zod";
import { translate } from "~/i18n/i18n-string";
import {
  localizeResource,
  localizedResourceSchema,
  useResourceLocalizationContext,
  type ResourceLocalizationContext,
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
    description: translate(mastery.description, context.lang),
    descriptor: context.t("weapon_mastery"),
  };
}

const i18nContext = {
  weapon_mastery: { en: "Weapon Mastery", it: "Padronanza d'Armi" },
};
