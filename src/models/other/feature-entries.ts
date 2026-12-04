import { useMemo } from "react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { translate } from "~/i18n/i18n-string";
import type { I18nSystem } from "~/i18n/i18n-system";
import { serializeResourceLink } from "~/models/resources/resource-link";
import { heading } from "~/ui/rich-text-page";
import { defaultFeature, type Feature } from "../resources/features/feature";
import { featureStore } from "../resources/features/feature-store";
import { localizeResourceText } from "../resources/localized-resource";
import type { FeatureEntry } from "../resources/features/feature-entry";

//------------------------------------------------------------------------------
// Format Feature Entries
//------------------------------------------------------------------------------

type FeatureEntryFormatOptions = {
  linkNames?: boolean;
};

//------------------------------------------------------------------------------
// Format Feature Entries
//------------------------------------------------------------------------------

function formatFeatureEntries(
  featureEntries: FeatureEntry[],
  features: Feature[],
  lang: string,
  system: I18nSystem,
  ti: (key: string, ...args: string[]) => string,
  options: FeatureEntryFormatOptions,
): string {
  const featuresById = new Map(features.map((feature) => [feature.id, feature]));

  return featureEntries
    .map((entry) => {
      const feature = featuresById.get(entry.id) ?? defaultFeature;
      const featureName = translate(feature.display_name, lang) || translate(feature.name, lang);
      const name = (featureName || " ").replace(" ", " ");
      const linkedName = options.linkNames
        ? serializeResourceLink({ id: entry.id, kind: "feature" }, name, name)
        : name;
      const description = localizeResourceText(feature.description, { lang, system });

      return [
        entry.minimum_level
          ? ti("name.min_level", linkedName, `${entry.minimum_level}`)
          : heading(linkedName),
        description,
      ]
        .filter(Boolean)
        .join("\r");
    })
    .filter(Boolean)
    .join("\n");
}

//------------------------------------------------------------------------------
// Use Localized Feature Entries
//------------------------------------------------------------------------------

const useFeatureResources = featureStore.useResources;

export function useLocalizedFeatureEntries(
  featureEntries: FeatureEntry[],
  system: I18nSystem,
  options: FeatureEntryFormatOptions = {},
): string {
  const { lang, ti } = useI18nLangContext(i18nContext);
  const { linkNames = false } = options;
  const featureIds = useMemo(
    () => featureEntries.map((featureEntry) => featureEntry.id),
    [featureEntries],
  );
  const features = useFeatureResources(featureIds);
  return useMemo(
    () =>
      formatFeatureEntries(featureEntries, features, lang, system, ti, {
        linkNames,
      }),
    [featureEntries, features, lang, linkNames, system, ti],
  );
}

//------------------------------------------------------------------------------
// I18n Context
//------------------------------------------------------------------------------

const i18nContext = {
  "name.min_level": {
    en: heading("Level <2>: <1>"), // 1 = Name, 2 = Min Level
    it: heading("Livello <2>: <1>"), // 1 = Name, 2 = Min Level
  },
};
