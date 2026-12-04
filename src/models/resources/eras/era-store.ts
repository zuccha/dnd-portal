import { resourceTranslationFields } from "../resource";
import { compareNames, compareNumbers } from "../resource-filtering";
import { resourceFiltersSchema, resourceOrderOptions } from "../resource-filters";
import { createResourceStore } from "../resource-store";
import { defaultEra } from "./era";
import { localizeEra, useEraLocalizationContext } from "./localized-era";

//------------------------------------------------------------------------------
// Era Store
//------------------------------------------------------------------------------

export const eraStore = createResourceStore("era", {
  compareResources: (a, b, filters, lang) =>
    filters.order_by === "number"
      ? compareNumbers(a.number, b.number, filters.order_dir) || compareNames(a, b, lang, "asc")
      : compareNames(a, b, lang, filters.order_dir),
  defaultFilters: { name: "", order_by: "number", order_dir: "asc" },
  defaultResource: defaultEra,
  displayName: { en: "Eras", it: "Epoche" },
  filtersSchema: resourceFiltersSchema,
  localizeResource: localizeEra,
  orderOptions: [
    ...resourceOrderOptions,
    {
      label: { en: "Number (ascending)", it: "Numero (crescente)" },
      value: "number.asc",
    },
    {
      label: { en: "Number (descending)", it: "Numero (decrescente)" },
      value: "number.desc",
    },
  ],
  translationFields: [...resourceTranslationFields, "description"],
  useLocalizationContext: useEraLocalizationContext,
});
