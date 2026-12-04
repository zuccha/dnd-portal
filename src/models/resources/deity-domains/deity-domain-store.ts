import { resourceTranslationFields } from "../resource";
import { resourceFiltersSchema, resourceOrderOptions } from "../resource-filters";
import { createResourceStore } from "../resource-store";
import { defaultDeityDomain } from "./deity-domain";
import { localizeDeityDomain, useDeityDomainLocalizationContext } from "./localized-deity-domain";

//------------------------------------------------------------------------------
// DeityDomain Store
//------------------------------------------------------------------------------

export const deityDomainStore = createResourceStore("deity_domain", {
  defaultFilters: { name: "", order_by: "name", order_dir: "asc" },
  defaultResource: defaultDeityDomain,
  displayName: { en: "Domains", it: "Domini" },
  filtersSchema: resourceFiltersSchema,
  localizeResource: localizeDeityDomain,
  orderOptions: resourceOrderOptions,
  translationFields: [...resourceTranslationFields, "description"],
  useLocalizationContext: useDeityDomainLocalizationContext,
});
