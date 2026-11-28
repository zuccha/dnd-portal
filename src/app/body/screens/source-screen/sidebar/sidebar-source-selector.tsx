import { Box, HStack, Span, VStack } from "@chakra-ui/react";
import { UploadIcon } from "lucide-react";
import { useCallback, useLayoutEffect, useMemo, useState } from "react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import catalogue, {
  useActiveSourceId,
  useSource,
  useSourceHasUnpublishedChanges,
  useSources,
} from "~/models/catalogue/catalogue";
import { type Source, canPublishSource } from "~/models/catalogue/source";
import { publishSourceBundle } from "~/models/catalogue/source-bundle-sync";
import { sourceTypes } from "~/models/types/source-type";
import { type SourceVersion, useTranslateSourceVersion } from "~/models/types/source-version";
import { Route } from "~/navigation/routes";
import CaptionInput from "~/ui/caption-input";
import IconButton from "~/ui/icon-button";
import Select, { type SelectOption } from "~/ui/select";
import { toaster } from "~/ui/toaster";
import { compareObjects } from "~/utils/object";
import { nilUuid } from "~/utils/uuid";

//------------------------------------------------------------------------------
// Sidebar Source Selector
//------------------------------------------------------------------------------

export type SidebarSourceSelectorProps = {
  versions: SourceVersion[];
};

export default function SidebarSourceSelector({ versions }: SidebarSourceSelectorProps) {
  const selectedSourceId = useActiveSourceId();
  const selectedSource = useSource(selectedSourceId ?? nilUuid);
  const selectedSourceReadonly = selectedSource?.registry?.access === "read";
  const hasUnpublishedChanges = useSourceHasUnpublishedChanges(selectedSourceId ?? nilUuid);
  const [publishing, setPublishing] = useState(false);

  const setSourceId = useCallback((sourceId: string | undefined) => {
    catalogue.setActiveSourceId(sourceId);
  }, []);

  const sources = useSources();

  const { lang, t } = useI18nLangContext(i18nContext);
  const translateSourceVersion = useTranslateSourceVersion(lang);

  const publishSource = useCallback(async () => {
    if (!selectedSource || !canPublishSource(selectedSource)) return;

    setPublishing(true);
    try {
      await publishSourceBundle(selectedSource.id);
    } catch (error) {
      console.error("Unable to publish source", error);
      toaster.error({ description: t("error.publish") });
    } finally {
      setPublishing(false);
    }
  }, [selectedSource, t]);

  const [sourceOptions, sourceCategories] = useMemo(() => {
    const categories = sourceTypes.flatMap((type) => {
      const items = itemizeSources(
        sources.filter((source) => source.type === type),
        versions,
        lang,
        translateSourceVersion,
      );

      return items.length ? [{ id: type, items, title: t(`select.${type}`) }] : [];
    });
    const items = categories.flatMap(({ items }) => items);

    return [items, categories];
  }, [sources, versions, lang, translateSourceVersion, t]);

  const sourceOptionIdsKey = useMemo(
    () => sourceOptions.map(({ value }) => value).join(","),
    [sourceOptions],
  );

  useLayoutEffect(() => {
    const sourceOptionIds = sourceOptionIdsKey ? sourceOptionIdsKey.split(",") : [];
    if (!sourceOptionIds.length) {
      catalogue.setActiveSourceId(undefined);
      return;
    }

    const next =
      selectedSourceId && sourceOptionIds.includes(selectedSourceId)
        ? selectedSourceId
        : sourceOptionIds[0];

    if (next !== selectedSourceId) catalogue.setActiveSourceId(next);
  }, [selectedSourceId, sourceOptionIdsKey]);

  return (
    <VStack align="stretch" flex={1} gap={2}>
      <HStack gap={2} w="full">
        <CaptionInput
          caption={selectedSourceReadonly ? `${t("sources")} • ${t("readonly")}` : t("sources")}
          flex={1}
        >
          <Select.Enum
            categories={sourceCategories}
            disabled={!sourceOptions.length}
            onValueChange={setSourceId}
            options={sourceOptions}
            positioning={{ slide: true }}
            size="sm"
            value={selectedSourceId ?? ""}
          />
        </CaptionInput>

        {canPublishSource(selectedSource) && (
          <Box position="relative">
            <IconButton
              Icon={UploadIcon}
              disabled={!hasUnpublishedChanges || publishing}
              label={t("publish")}
              loading={publishing}
              onClick={publishSource}
              rounded="sm"
              size="sm"
              variant="outline"
            />
            {hasUnpublishedChanges && (
              <Span
                bg="fg.error"
                borderRadius="full"
                boxSize={2}
                position="absolute"
                right={-0.5}
                top={-0.5}
              />
            )}
          </Box>
        )}
      </HStack>
    </VStack>
  );
}

//------------------------------------------------------------------------------
// Sources To Options
//------------------------------------------------------------------------------

function itemizeSources(
  sources: Source[],
  versions: SourceVersion[],
  lang: string,
  translateSourceVersion: (version: SourceVersion) => string,
): SelectOption<string>[] {
  return sources
    .filter((source) => versions.includes(source.version))
    .map((source) => sourceToOption(source, lang, translateSourceVersion))
    .sort(compareObjects("label"));
}

//------------------------------------------------------------------------------
// Source To Option
//------------------------------------------------------------------------------

function sourceToOption(
  source: Source,
  lang: string,
  translateSourceVersion: (version: SourceVersion) => string,
): SelectOption<string> {
  const name = source.name[lang];
  const version = translateSourceVersion(source.version);

  return {
    dropdownLabel: name ? `${version} • ${name}` : source.code,
    label: source.code,
    value: source.id,
  };
}

//------------------------------------------------------------------------------
// I18n Context
//------------------------------------------------------------------------------

const i18nContext = {
  "error.publish": {
    en: "The source could not be published.",
    it: "Non è stato possibile pubblicare la fonte.",
  },
  "publish": {
    en: "Publish",
    it: "Pubblica",
  },
  "readonly": {
    en: "Read-only",
    it: "Sola lettura",
  },
  "select.adventure": {
    en: "Adventures",
    it: "Avventure",
  },
  "select.campaign": {
    en: "Campaigns",
    it: "Campagne",
  },
  "select.core": {
    en: "Core",
    it: "Core",
  },
  "select.miscellaneous": {
    en: "Miscellaneous",
    it: "Varie",
  },
  "select.setting": {
    en: "Settings",
    it: "Ambientazioni",
  },
  "select.supplement": {
    en: "Supplements",
    it: "Supplementi",
  },
  "sources": {
    en: "Source",
    it: "Fonte",
  },
  [Route.Sources]: {
    en: "Sources",
    it: "Fonti",
  },
};
