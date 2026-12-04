import {
  compareChronicleDateToMaximum,
  compareChronicleDateToMinimum,
  compareChronicleDates,
} from "~/models/other/chronicle-date";
import { compareNames } from "../resource-filtering";
import { createResourceStore } from "../resource-store";
import { defaultChronicleEntry, chronicleEntryTranslationFields } from "./chronicle-entry";
import {
  chronicleEntryFiltersSchema,
  chronicleEntryOrderOptions,
  defaultChronicleEntryFilters,
} from "./chronicle-entry-filters";
import {
  localizeChronicleEntry,
  useChronicleEntryLocalizationContext,
} from "./localized-chronicle-entry";

//------------------------------------------------------------------------------
// Chronicle Entry Store
//------------------------------------------------------------------------------

export const chronicleEntryStore = createResourceStore("chronicle_entry", {
  compareResources: (a, b, filters, lang) => {
    if (filters.order_by !== "date") return compareNames(a, b, lang, filters.order_dir);

    const dateOrder = compareChronicleDates(a.date, b.date);
    return (
      (filters.order_dir === "desc" ? -dateOrder : dateOrder) || compareNames(a, b, lang, "asc")
    );
  },
  defaultFilters: defaultChronicleEntryFilters,
  defaultResource: defaultChronicleEntry,
  displayName: { en: "Chronicle", it: "Cronologia" },
  filtersSchema: chronicleEntryFiltersSchema,
  matchesResource: (entry, filters) =>
    (!filters.date_min || compareChronicleDateToMinimum(entry.date, filters.date_min) >= 0) &&
    (!filters.date_max || compareChronicleDateToMaximum(entry.date, filters.date_max) <= 0),
  localizeResource: localizeChronicleEntry,
  orderOptions: chronicleEntryOrderOptions,
  translationFields: chronicleEntryTranslationFields,
  useLocalizationContext: useChronicleEntryLocalizationContext,
});
