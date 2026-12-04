import z from "zod";
import {
  localizeResource,
  localizedResourceSchema,
  useResourceLocalizationContext,
  type ResourceLocalizationContext,
  localizeResourceText,
} from "../localized-resource";
import { deityDomainSchema, type DeityDomain } from "./deity-domain";

//------------------------------------------------------------------------------
// Localized DeityDomain
//------------------------------------------------------------------------------

export const localizedDeityDomainSchema = localizedResourceSchema(
  deityDomainSchema,
  z.literal("deity_domain"),
);

export type LocalizedDeityDomain = z.infer<typeof localizedDeityDomainSchema>;

//------------------------------------------------------------------------------
// Use DeityDomain Localization Context
//------------------------------------------------------------------------------

export function useDeityDomainLocalizationContext(): ResourceLocalizationContext {
  return useResourceLocalizationContext(i18nContext);
}

//------------------------------------------------------------------------------
// Localize DeityDomain
//------------------------------------------------------------------------------

export function localizeDeityDomain(
  deityDomain: DeityDomain,
  context: ResourceLocalizationContext,
): LocalizedDeityDomain {
  return {
    ...localizeResource(deityDomain, context),
    description: localizeResourceText(deityDomain.description, context),
    descriptor: context.t("deity_domain"),
  };
}

//------------------------------------------------------------------------------
// I18n Context
//------------------------------------------------------------------------------

const i18nContext = {
  deity_domain: { en: "Domain", it: "Dominio" },
};
