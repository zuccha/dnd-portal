import { useMemo } from "react";
import z from "zod";
import { translate } from "~/i18n/i18n-string";
import catalogue from "~/models/catalogue/catalogue";
import type { RelatedResourceEntries } from "~/models/catalogue/resource-relations";
import { nilUuid } from "~/utils/uuid";
import { useTranslateCreatureAlignment } from "../../types/creature-alignment";
import { type ChronicleEntry } from "../chronicle-entries/chronicle-entry";
import { appendChronicleEntriesToDescription } from "../chronicle-entries/chronicle-entry-description";
import { deityDomainStore } from "../deity-domains/deity-domain-store";
import {
  type ResourceLocalizationContext,
  localizeResource,
  localizedFieldSchema,
  localizedResourceLinkSchema,
  localizedResourceSchema,
  useResourceLocalizationContext,
} from "../localized-resource";
import { type Deity, deitySchema } from "./deity";

//------------------------------------------------------------------------------
// Localized Deity Schema
//------------------------------------------------------------------------------

export const localizedDeitySchema = localizedResourceSchema(deitySchema, z.literal("deity")).extend(
  {
    alignment: localizedFieldSchema,
    domain: localizedFieldSchema.extend({
      resource: localizedResourceLinkSchema(z.literal("deity_domain")).nullable().default(null),
    }),
  },
);

//------------------------------------------------------------------------------
// Localized Deity Type
//------------------------------------------------------------------------------

export type LocalizedDeity = z.infer<typeof localizedDeitySchema>;

//------------------------------------------------------------------------------
// Deity Localization Context
//------------------------------------------------------------------------------

type DeityLocalizationContext = ResourceLocalizationContext & {
  chronicleEntries: ChronicleEntry[];
  domain: ReturnType<typeof deityDomainStore.useResource>;
  translateCreatureAlignment: (value: Deity["alignment"]) => string;
};

//------------------------------------------------------------------------------
// Chronicle Entry Resources
//------------------------------------------------------------------------------

const chronicleEntryResources = catalogue.createResourceStore("chronicle_entry");
const useChronicleEntries = chronicleEntryResources.useResources as (
  resourceIds: string[],
) => ChronicleEntry[];

//------------------------------------------------------------------------------
// Deity Domain Resource
//------------------------------------------------------------------------------

const useDeityDomain = deityDomainStore.useResource;

//------------------------------------------------------------------------------
// Use Deity Localization Context
//------------------------------------------------------------------------------

export function useDeityLocalizationContext(
  deity: Deity,
  related: RelatedResourceEntries<"deity">,
): DeityLocalizationContext {
  const context = useResourceLocalizationContext(i18nContext);
  const chronicleEntries = useChronicleEntries(related.chronicle_entries.map(({ id }) => id));
  const domain = useDeityDomain(deity.domain_id ?? nilUuid);
  const translateCreatureAlignment = useTranslateCreatureAlignment(context.lang);

  return useMemo(
    () => ({ ...context, chronicleEntries, domain, translateCreatureAlignment }),
    [chronicleEntries, context, domain, translateCreatureAlignment],
  );
}

//------------------------------------------------------------------------------
// Localize Deity
//------------------------------------------------------------------------------

export function localizeDeity(deity: Deity, context: DeityLocalizationContext): LocalizedDeity {
  const alignment = context.translateCreatureAlignment(deity.alignment);
  const domain = context.domain;
  const domainName = domain
    ? translate(domain.name, context.lang) || context.t("name.missing")
    : "";
  const epithet = translate(deity.epithet, context.lang);

  const localizedResource = localizeResource(deity, context);

  return {
    ...localizedResource,
    description: appendChronicleEntriesToDescription(
      localizedResource.description,
      context.chronicleEntries,
      context.lang,
    ),
    descriptor: epithet,

    alignment: {
      label: context.t("alignment"),
      value: alignment,
    },
    domain: {
      label: context.t("domain"),
      resource: domain ? { id: domain.id, kind: domain.kind, name: domainName } : null,
      value: domainName || context.t("no_domain"),
    },
  };
}

//------------------------------------------------------------------------------
// I18n Context
//------------------------------------------------------------------------------

const i18nContext = {
  alignment: { en: "Alignment", it: "Allineamento" },
  domain: { en: "Domain", it: "Dominio" },
  no_domain: { en: "No Domain", it: "Senza Dominio" },
};
