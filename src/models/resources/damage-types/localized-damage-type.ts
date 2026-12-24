import z from "zod";
import {
  localizeResource,
  localizedResourceSchema,
  type ResourceLocalizationContext,
  useResourceLocalizationContext,
} from "../localized-resource";
import { damageTypeSchema, type DamageType } from "./damage-type";

//------------------------------------------------------------------------------
// Localized Damage Type
//------------------------------------------------------------------------------

export const localizedDamageTypeSchema = localizedResourceSchema(
  damageTypeSchema,
  z.literal("damage_type"),
);
export type LocalizedDamageType = z.infer<typeof localizedDamageTypeSchema>;

//------------------------------------------------------------------------------
// Damage Type Localization
//------------------------------------------------------------------------------

export function useDamageTypeLocalizationContext(): ResourceLocalizationContext {
  return useResourceLocalizationContext(i18nContext);
}

export function localizeDamageType(
  resource: DamageType,
  context: ResourceLocalizationContext,
): LocalizedDamageType {
  return { ...localizeResource(resource, context), descriptor: context.t("descriptor") };
}

const i18nContext = { descriptor: { en: "Damage Type", it: "Tipo di Danno" } };
