import {
  CloseButton,
  Breadcrumb,
  Dialog,
  HStack,
  Input,
  Portal,
  Tabs,
  Text,
  VStack,
} from "@chakra-ui/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { setAutoUpdateSources, useAutoUpdateSources } from "~/app/app-settings";
import useAuth from "~/auth/use-auth";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import catalogue, { useActiveSourceId, useSources } from "~/models/catalogue/catalogue";
import {
  sourceRegistryMetadataFromSource,
  type Source,
  type SourceDependency,
} from "~/models/catalogue/source";
import {
  type SourceBundle,
  canAccessPrivateResources,
  filterSourceBundleResources,
} from "~/models/catalogue/source-bundle";
import { deleteSourceBundle, saveSourceBundle } from "~/models/catalogue/source-bundle-indexed-db";
import { parseSourceBundle } from "~/models/catalogue/source-bundle-migrations/migrate-source-bundle";
import { publishSourceBundle } from "~/models/catalogue/source-bundle-sync";
import {
  analyzeRegistrySourceDependencies,
  canRegisterRegistrySource,
  fetchRegistrySourceBundles,
  fetchRegistrySources,
  registerRegistrySourceBundle,
} from "~/models/registry/registry";
import { resourceDeckStore } from "~/models/resource-decks/resource-deck-store";
import {
  type SourceVersion,
  sourceVersions,
  useSelectedSourceVersion,
  useSourceVersionOptions,
  useTranslateSourceVersion,
} from "~/models/types/source-version";
import { sourceSettingsRoute } from "~/navigation/routes";
import Button from "~/ui/button";
import CaptionInput from "~/ui/caption-input";
import Checkbox from "~/ui/checkbox";
import ConfirmationDialog from "~/ui/confirmation-dialog";
import SectionHeading from "~/ui/section-heading";
import Select from "~/ui/select";
import { toaster } from "~/ui/toaster";
import { downloadFile } from "~/utils/download";
import { prepareSourceBatch, type SourceBatch } from "./source-batch-import";
import SourceCreateDialog from "./source-create-dialog";
import SourceDependenciesDialog, {
  SourceDependenciesDialogContent,
} from "./source-dependencies-dialog";
import SourceImportDialog from "./source-import-dialog";
import SourceGroups from "./source-list";
import {
  createSourceListEntry,
  getInstalledSourceStatus,
  getLocalSourceStatus,
  groupSourcesByType,
} from "./source-list-utils";
import i18nContext from "./sources-i18n";

//------------------------------------------------------------------------------
// Source Dependency Prompt
//------------------------------------------------------------------------------

type SourceDependencyPrompt = {
  bundle?: SourceBundle;
  navigateAfter: boolean;
  missingDependencies: SourceDependency[];
  registryDependencies: Source[];
  registrySourceIds: string[];
  source: Source;
};

//------------------------------------------------------------------------------
// Source Removal Prompt
//------------------------------------------------------------------------------

type SourceRemovalPrompt = {
  dependentSources: Source[];
  resourceDeckCount: number;
  source: Source;
};

//------------------------------------------------------------------------------
// Source Import Prompt
//------------------------------------------------------------------------------

type SourceImportPrompt = {
  bundle: SourceBundle;
  source: Source;
};

//------------------------------------------------------------------------------
// Source Confirmation Prompt
//------------------------------------------------------------------------------

type SourceConfirmationPrompt = {
  action: "make-local" | "make-official";
  source: Source;
};

//------------------------------------------------------------------------------
// Sources Panel
//------------------------------------------------------------------------------

export default function SourcesPanel() {
  const { lang, t, ti } = useI18nLangContext(i18nContext);
  const navigate = useNavigate();
  const auth = useAuth();
  const activeSourceId = useActiveSourceId();
  const sources = useSources();
  const autoUpdateSources = useAutoUpdateSources();
  const [selectedVersions, setSelectedVersions] = useSelectedSourceVersion();
  const sourceVersionOptions = useSourceVersionOptions();
  const translateSourceVersion = useTranslateSourceVersion(lang);
  const inputRef = useRef<HTMLInputElement>(null);
  const sourcesRef = useRef(sources);
  const [error, setError] = useState<string>();
  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [exportSource, setExportSource] = useState<Source | "all">();
  const [includePrivate, setIncludePrivate] = useState(true);
  const [registrySources, setRegistrySources] = useState<Source[]>([]);
  const [registryLoading, setRegistryLoading] = useState(true);
  const [registryError, setRegistryError] = useState(false);
  const [canRegisterSources, setCanRegisterSources] = useState(false);
  const [busySourceId, setBusySourceId] = useState<string>();
  const [dependencyPrompt, setDependencyPrompt] = useState<SourceDependencyPrompt>();
  const [batch, setBatch] = useState<SourceBatch>();
  const [importing, setImporting] = useState(false);
  const [importPrompt, setImportPrompt] = useState<SourceImportPrompt>();
  const [removalPrompt, setRemovalPrompt] = useState<SourceRemovalPrompt>();
  const [removeSourceDecks, setRemoveSourceDecks] = useState(false);
  const [confirmationPrompt, setConfirmationPrompt] = useState<SourceConfirmationPrompt>();
  const importDependencies =
    dependencyPrompt?.bundle && !dependencyPrompt.navigateAfter ? dependencyPrompt : undefined;
  const localSourcesById = useMemo(
    () => new Map(sources.map((source) => [source.id, source])),
    [sources],
  );

  //------------------------------------------------------------------------------
  // Update Sources Reference
  //------------------------------------------------------------------------------

  useEffect(() => {
    sourcesRef.current = sources;
  }, [sources]);

  useEffect(() => {
    if (auth.loading) return;

    let active = true;
    setRegistryLoading(true);

    Promise.all([fetchRegistrySources(), canRegisterRegistrySource()])
      .then(async ([nextSources, canRegister]) => {
        if (!active) return;
        setRegistrySources(nextSources);
        setCanRegisterSources(canRegister);
        setRegistryError(false);

        const registrySourceById = new Map(nextSources.map((source) => [source.id, source]));
        await Promise.all(
          sourcesRef.current.map((source) => {
            if (!source.registry) return undefined;
            const remoteRegistry = registrySourceById.get(source.id)?.registry;
            return catalogue.updateSourceRegistryMetadata(source.id, (registry) =>
              registry
                ? {
                    ...registry,
                    access: remoteRegistry?.access,
                    visibility: remoteRegistry?.visibility ?? registry.visibility,
                  }
                : undefined,
            );
          }),
        );
      })
      .catch((error) => {
        console.error(error);
        if (active) setRegistryError(true);
      })
      .finally(() => {
        if (active) setRegistryLoading(false);
      });

    return () => {
      active = false;
    };
  }, [auth.loading, auth.user?.id]);

  const visibleSources = sources.filter(({ version }) => selectedVersions.includes(version));
  const localSourceGroups = groupSourcesByType(
    visibleSources
      .filter((source) => !source.registry)
      .map((source) =>
        createSourceListEntry(
          source,
          getLocalSourceStatus(source, registrySources, registryLoading),
        ),
      ),
    lang,
  );
  const officialSourceGroups = groupSourcesByType(
    registrySources
      .map((registrySource) => {
        const source = localSourcesById.get(registrySource.id);
        return createSourceListEntry(
          source ?? registrySource,
          source?.registry
            ? getInstalledSourceStatus(source, registrySource)
            : source
              ? "detached"
              : "available",
        );
      })
      .filter(({ source }) => selectedVersions.includes(source.version)),
    lang,
  );
  const allSourceGroups = groupSourcesByType(
    [
      ...visibleSources.map((source) =>
        createSourceListEntry(
          source,
          source.registry
            ? getInstalledSourceStatus(
                source,
                registrySources.find(({ id }) => id === source.id) ?? source,
              )
            : registrySources.some(({ id }) => id === source.id)
              ? "detached"
              : "local",
        ),
      ),
      ...registrySources
        .filter(
          ({ id, version }) => !localSourcesById.has(id) && selectedVersions.includes(version),
        )
        .map((source) => createSourceListEntry(source, "available")),
    ],
    lang,
  );

  //----------------------------------------------------------------------------
  // Persist Source Bundles
  //----------------------------------------------------------------------------

  const persistSourceBundles = async ({
    activate = true,
    localBundle,
    navigateAfter = false,
    registryBundles = [],
  }: {
    activate?: boolean;
    localBundle?: SourceBundle;
    navigateAfter?: boolean;
    registryBundles?: SourceBundle[];
  }) => {
    function saveBundle(bundle: SourceBundle, origin: "local" | "registry") {
      const registrySource =
        registrySources.find(({ id }) => id === bundle.source.id) ??
        localSourcesById.get(bundle.source.id);
      const registry = registrySource?.registry ?? bundle.source.registry;
      const bundleWithRegistry = registry
        ? { ...bundle, source: { ...bundle.source, registry } }
        : bundle;

      return saveSourceBundle(
        filterSourceBundleResources(bundleWithRegistry, {
          includePrivate: !registry || canAccessPrivateResources(bundleWithRegistry.source),
        }),
        origin,
      );
    }

    const savedBundles = await Promise.all([
      ...(localBundle ? [saveBundle(localBundle, "local")] : []),
      ...registryBundles.map((bundle) => saveBundle(bundle, "registry")),
    ]);
    for (const bundle of savedBundles) {
      catalogue.importSourceBundle(bundle, { activate });
      await catalogue.refreshSourceState(bundle.source.id);
    }
    if (navigateAfter && savedBundles[0]) navigate(sourceSettingsRoute(savedBundles[0].source.id));
  };

  //----------------------------------------------------------------------------
  // Start Source Import
  //----------------------------------------------------------------------------

  const startSourceImport = async (
    bundle: SourceBundle,
    navigateAfter = false,
  ): Promise<boolean> => {
    const analysis = analyzeRegistrySourceDependencies(
      bundle.source,
      registrySources,
      new Set(localSourcesById.keys()),
    );

    if (analysis.registryDependencies.length || analysis.missingDependencies.length) {
      setDependencyPrompt({
        bundle,
        missingDependencies: analysis.missingDependencies,
        navigateAfter,
        registryDependencies: analysis.registryDependencies,
        registrySourceIds: analysis.registrySourceIds,
        source: bundle.source,
      });
      return false;
    }

    await persistSourceBundles({ localBundle: bundle, navigateAfter });
    return true;
  };

  //----------------------------------------------------------------------------
  // Import Multiple Sources
  //----------------------------------------------------------------------------

  const completeBatch = async (plan: SourceBatch) => {
    setImporting(true);
    let imported = 0;
    const failed: string[] = [];
    try {
      for (const localBundle of plan.bundles) {
        try {
          await persistSourceBundles({ activate: false, localBundle });
          imported++;
        } catch (error) {
          console.error(error);
          failed.push(localBundle.source.code);
        }
      }
      const errors = plan.skipped + failed.length;
      const summary = ti("import.summary", String(imported), String(errors));
      toaster.create({
        description: failed.length ? `${summary} ${failed.join(", ")}` : summary,
        type: errors ? "warning" : "success",
      });
    } finally {
      setImporting(false);
      setBatch(undefined);
    }
  };

  const importFiles = async (input: HTMLInputElement) => {
    const files = Array.from(input.files ?? []);
    if (files.length <= 1) return importSource(files[0]);
    input.value = "";
    setError(undefined);
    setImporting(true);
    try {
      const plan = await prepareSourceBatch(files, new Set(localSourcesById.keys()));
      if (plan.skipped || plan.missing.length || plan.overwrite.length) setBatch(plan);
      else await completeBatch(plan);
    } catch (error) {
      console.error(error);
      setError(t("error.import"));
    } finally {
      setImporting(false);
    }
  };

  //----------------------------------------------------------------------------
  // Import Source
  //----------------------------------------------------------------------------

  const importSource = async (file: File | undefined) => {
    if (!file) return;
    setError(undefined);

    try {
      const text = await file.text();
      const bundle = parseSourceBundle(JSON.parse(text));

      if (localSourcesById.has(bundle.source.id)) {
        setImportPrompt({ bundle, source: bundle.source });
        return;
      }

      const imported = await startSourceImport(bundle);
      if (imported) toaster.success({ description: t("import.success") });
    } catch (e) {
      console.error(e);
      setError(t("error.import"));
    } finally {
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  //----------------------------------------------------------------------------
  // Complete Source Import
  //----------------------------------------------------------------------------

  const completeSourceImport = async () => {
    const prompt = importPrompt;
    if (!prompt || importing) return;

    setImporting(true);
    try {
      const imported = await startSourceImport(prompt.bundle);
      setImportPrompt(undefined);
      if (imported) toaster.success({ description: t("import.success") });
    } catch (e) {
      console.error(e);
      setError(t("error.import"));
      setImportPrompt(undefined);
    } finally {
      setImporting(false);
    }
  };

  //----------------------------------------------------------------------------
  // Create Source
  //----------------------------------------------------------------------------

  const createSource = async (bundle: SourceBundle) => {
    if (!bundle.source.code || !bundle.source.name[lang]) {
      setError(t("error.create_required"));
      return;
    }

    setCreating(true);
    setError(undefined);

    try {
      const imported = await startSourceImport(bundle, true);
      if (imported) setCreateOpen(false);
    } catch (e) {
      console.error(e);
      setError(t("error.create"));
    } finally {
      setCreating(false);
    }
  };

  //----------------------------------------------------------------------------
  // Remove Source
  //----------------------------------------------------------------------------

  const removeSource = async (sourceId: string) => {
    const source = sources.find((source) => source.id === sourceId);
    if (!source) return;

    const dependentSources = sources.filter(
      (candidate) =>
        candidate.id !== source.id &&
        [...candidate.includes, ...candidate.requires].some(
          ({ source_id }) => source_id === source.id,
        ),
    );

    setRemoveSourceDecks(false);
    setRemovalPrompt({
      dependentSources,
      resourceDeckCount: resourceDeckStore.getResourceDecks(source.id).length,
      source,
    });
  };

  //----------------------------------------------------------------------------
  // Complete Source Removal
  //----------------------------------------------------------------------------

  const completeSourceRemoval = async () => {
    const prompt = removalPrompt;
    if (!prompt) return;

    setRemovalPrompt(undefined);

    setError(undefined);

    try {
      await deleteSourceBundle(prompt.source.id);
      if (removeSourceDecks) resourceDeckStore.deleteSourceResourceDecks(prompt.source.id);
      else if (prompt.resourceDeckCount > 0)
        resourceDeckStore.markSourceResourceDecksOrphaned(prompt.source);
      catalogue.removeSourceBundle(prompt.source.id);
    } catch (e) {
      console.error(e);
      setError(t("error.remove"));
    }
  };

  //------------------------------------------------------------------------------
  // Publish Source
  //------------------------------------------------------------------------------

  const publishSource = async (source: Source) => {
    setBusySourceId(source.id);
    setError(undefined);

    try {
      const publishedSource = await publishSourceBundle(source.id);
      setRegistrySources((previousSources) =>
        previousSources.map((registrySource) =>
          registrySource.id === publishedSource?.id && publishedSource
            ? publishedSource
            : registrySource,
        ),
      );
    } catch (e) {
      console.error(e);
      toaster.error({ description: t("error.publish") });
    } finally {
      setBusySourceId(undefined);
    }
  };

  //------------------------------------------------------------------------------
  // Register Source
  //------------------------------------------------------------------------------

  const registerSource = async (source: Source) => {
    const bundle = catalogue.getSourceBundle(source.id, {
      includePrivate: true,
    });
    if (!bundle) return;

    setBusySourceId(source.id);
    setError(undefined);

    try {
      await registerRegistrySourceBundle(bundle);
      const registeredSource = (await fetchRegistrySources()).find(({ id }) => id === source.id);
      if (registeredSource?.registry)
        await catalogue.updateSource(source.id, (current) => ({
          ...current,
          registry: sourceRegistryMetadataFromSource(registeredSource),
        }));
      await catalogue.markSourcePublished(source.id);
      setRegistrySources((previousSources) => [
        ...previousSources.filter(({ id }) => id !== registeredSource?.id),
        ...(registeredSource ? [registeredSource] : []),
      ]);
    } catch (e) {
      console.error(e);
      setError(t("error.register"));
    } finally {
      setBusySourceId(undefined);
    }
  };

  //----------------------------------------------------------------------------
  // Complete Source Dependency Prompt
  //----------------------------------------------------------------------------

  const completeSourceDependencyPrompt = async (downloadDependencies: boolean) => {
    const prompt = dependencyPrompt;
    if (!prompt) return;

    setDependencyPrompt(undefined);
    setBusySourceId(prompt.source.id);
    setError(undefined);

    try {
      const sourceIds = downloadDependencies
        ? prompt.registrySourceIds
        : prompt.bundle
          ? []
          : prompt.registrySourceIds.slice(0, 1);

      await persistSourceBundles({
        localBundle: prompt.bundle,
        navigateAfter: prompt.navigateAfter,
        registryBundles: await fetchRegistrySourceBundles(sourceIds),
      });
      if (prompt.bundle && !prompt.navigateAfter)
        toaster.success({ description: t("import.success") });
      if (prompt.navigateAfter) setCreateOpen(false);
    } catch (e) {
      console.error(e);
      setError(prompt.bundle ? t("error.import") : t("error.download"));
    } finally {
      setBusySourceId(undefined);
    }
  };

  //----------------------------------------------------------------------------
  // Download Registry Source
  //----------------------------------------------------------------------------

  const downloadRegistrySource = async (registrySource: Source) => {
    const officialSource =
      registrySources.find(({ id }) => id === registrySource.id) ?? registrySource;

    setConfirmationPrompt(undefined);
    setBusySourceId(officialSource.id);
    setError(undefined);

    try {
      const analysis = analyzeRegistrySourceDependencies(
        officialSource,
        registrySources,
        new Set(localSourcesById.keys()),
      );
      const registrySourceIds = [officialSource.id, ...analysis.registrySourceIds];

      if (analysis.registryDependencies.length || analysis.missingDependencies.length) {
        setDependencyPrompt({
          missingDependencies: analysis.missingDependencies,
          navigateAfter: false,
          registryDependencies: analysis.registryDependencies,
          registrySourceIds,
          source: officialSource,
        });
        return;
      }

      await persistSourceBundles({
        registryBundles: await fetchRegistrySourceBundles(registrySourceIds),
      });
    } catch (e) {
      console.error(e);
      setError(t("error.download"));
    } finally {
      setBusySourceId(undefined);
    }
  };

  //----------------------------------------------------------------------------
  // Make Source Local
  //----------------------------------------------------------------------------

  const makeSourceLocal = async (source: Source) => {
    if (!source.registry) return;

    setConfirmationPrompt(undefined);
    setBusySourceId(source.id);
    setError(undefined);

    try {
      await catalogue.detachSource(source.id);
    } catch (e) {
      console.error(e);
      setError(t("error.make_local"));
    } finally {
      setBusySourceId(undefined);
    }
  };

  //------------------------------------------------------------------------------
  // Request Registry Source Download
  //------------------------------------------------------------------------------

  const requestRegistrySourceDownload = (registrySource: Source) => {
    const officialSource =
      registrySources.find(({ id }) => id === registrySource.id) ?? registrySource;
    if (localSourcesById.has(officialSource.id)) {
      setConfirmationPrompt({ action: "make-official", source: officialSource });
      return;
    }
    void downloadRegistrySource(officialSource);
  };

  //------------------------------------------------------------------------------
  // Request Source Detachment
  //------------------------------------------------------------------------------

  const requestSourceLocal = (source: Source) => {
    if (source.registry) setConfirmationPrompt({ action: "make-local", source });
  };

  //------------------------------------------------------------------------------
  // Confirm Source Action
  //------------------------------------------------------------------------------

  const confirmSourceAction = async () => {
    const prompt = confirmationPrompt;
    if (!prompt) return;

    if (prompt.action === "make-official") await downloadRegistrySource(prompt.source);
    else await makeSourceLocal(prompt.source);
  };

  //----------------------------------------------------------------------------
  // Open Export Dialog
  //----------------------------------------------------------------------------

  const openExportDialog = (source: Source | "all") => {
    setError(undefined);
    setExportSource(source);
    setIncludePrivate(true);
  };

  //------------------------------------------------------------------------------
  // Open Source Settings
  //------------------------------------------------------------------------------

  const openSourceSettings = (source: Source) => {
    navigate(sourceSettingsRoute(source.id));
  };

  //----------------------------------------------------------------------------
  // Close Export Dialog
  //----------------------------------------------------------------------------

  const closeExportDialog = () => {
    setExportSource(undefined);
  };

  //----------------------------------------------------------------------------
  // Export Selected Sources
  //----------------------------------------------------------------------------

  const exportSelectedSources = () => {
    if (!exportSource) return;

    setError(undefined);

    try {
      const selected = exportSource === "all" ? visibleSources : [exportSource];
      for (const source of selected) {
        const bundle = catalogue.getSourceBundle(source.id, { includePrivate });
        if (!bundle) throw new Error(`Source not found: ${source.id}`);
        downloadFile(JSON.stringify(bundle, null, 2), `${source.code}.json`, "json");
      }
      if (exportSource === "all") {
        toaster.success({ description: ti("export.requested", String(selected.length)) });
      }
      closeExportDialog();
    } catch (e) {
      console.error(e);
      setError(t("error.export"));
    }
  };

  return (
    <>
      <VStack
        align="stretch"
        flex={1}
        gap={{ base: 4, md: 6 }}
        h="full"
        overflow="auto"
        pb={0}
        pt={{ base: 4, md: 10 }}
        px={{ base: 4, md: 10 }}
        w="full"
      >
        <HStack
          align="center"
          flexDirection={{ base: "column", sm: "row" }}
          gap={4}
          justify="space-between"
          w="full"
        >
          <Breadcrumb.Root fontWeight="semibold" size="lg">
            <Breadcrumb.List>
              <Breadcrumb.Item>
                <Breadcrumb.CurrentLink>{t("title")}</Breadcrumb.CurrentLink>
              </Breadcrumb.Item>
            </Breadcrumb.List>
          </Breadcrumb.Root>

          <HStack flexWrap="wrap" justify={{ base: "flex-start", sm: "flex-end" }}>
            <Button
              onClick={() => {
                setError(undefined);
                setCreateOpen(true);
              }}
              size="sm"
            >
              {t("create")}
            </Button>

            <Button disabled={importing} onClick={() => inputRef.current?.click()} size="sm">
              {t("import")}
            </Button>

            <Button
              disabled={!visibleSources.length}
              onClick={() => openExportDialog("all")}
              size="sm"
              variant="outline"
            >
              {t("export.all")}
            </Button>
          </HStack>
        </HStack>

        <VStack align="flex-start" gap={3} w="full">
          <SectionHeading>{t("settings")}</SectionHeading>
          <CaptionInput caption={t("version_filter")} maxW="full" w={48}>
            <Select.Enum<SourceVersion | "all">
              onValueChange={(version) =>
                setSelectedVersions(version === "all" ? sourceVersions : [version])
              }
              options={[{ label: t("version_filter.all"), value: "all" }, ...sourceVersionOptions]}
              size="sm"
              value={selectedVersions.length === 1 ? selectedVersions[0] : "all"}
            />
          </CaptionInput>
          <Checkbox
            label={t("auto_update")}
            maxW="max-content"
            onValueChange={setAutoUpdateSources}
            value={autoUpdateSources}
          />
        </VStack>

        <Input
          accept="application/json,.json"
          display="none"
          multiple
          onChange={(event) => importFiles(event.currentTarget)}
          ref={inputRef}
          type="file"
        />

        {error && (
          <Text color="fg.error" fontSize="sm">
            {error}
          </Text>
        )}

        {sources.length || registrySources.length || registryLoading ? (
          <Tabs.Root
            defaultValue="all"
            display="flex"
            flex={1}
            flexDirection="column"
            mx={{ base: -4, md: -10 }}
            w={{ base: "calc(100% + 2rem)", md: "calc(100% + 5rem)" }}
          >
            <Tabs.List borderBottomWidth={1} px={{ base: 4, md: 10 }}>
              <Tabs.Trigger value="all">{t("all")}</Tabs.Trigger>
              <Tabs.Trigger value="my-sources">{t("my_sources")}</Tabs.Trigger>
              <Tabs.Trigger value="official">{t("repository")}</Tabs.Trigger>
            </Tabs.List>

            <Tabs.Content
              bg="bg.muted"
              flex={1}
              pb={{ base: 4, md: 10 }}
              px={{ base: 4, md: 10 }}
              value="all"
            >
              {registryError && (
                <Text color="fg.muted" fontSize="sm" pt={4}>
                  {t("registry_unavailable")}
                </Text>
              )}
              <SourceGroups
                activeSourceId={activeSourceId}
                busySourceId={busySourceId}
                groups={allSourceGroups}
                lang={lang}
                onDownload={requestRegistrySourceDownload}
                onExport={openExportDialog}
                onMakeLocal={requestSourceLocal}
                onPublish={publishSource}
                onRegister={canRegisterSources ? registerSource : undefined}
                onRemove={removeSource}
                onSelectSource={(sourceId) => catalogue.setActiveSourceId(sourceId)}
                onSettings={openSourceSettings}
                translateSourceVersion={translateSourceVersion}
              />
            </Tabs.Content>

            <Tabs.Content
              bg="bg.muted"
              flex={1}
              pb={{ base: 4, md: 10 }}
              px={{ base: 4, md: 10 }}
              value="my-sources"
            >
              <SourceGroups
                activeSourceId={activeSourceId}
                busySourceId={busySourceId}
                groups={localSourceGroups}
                lang={lang}
                onDownload={requestRegistrySourceDownload}
                onExport={openExportDialog}
                onPublish={publishSource}
                onRegister={canRegisterSources ? registerSource : undefined}
                onRemove={removeSource}
                onSelectSource={(sourceId) => catalogue.setActiveSourceId(sourceId)}
                onSettings={openSourceSettings}
                translateSourceVersion={translateSourceVersion}
              />
            </Tabs.Content>

            <Tabs.Content
              bg="bg.muted"
              flex={1}
              pb={{ base: 4, md: 10 }}
              px={{ base: 4, md: 10 }}
              value="official"
            >
              <SourceGroups
                activeSourceId={activeSourceId}
                busySourceId={busySourceId}
                groups={officialSourceGroups}
                lang={lang}
                onDownload={requestRegistrySourceDownload}
                onExport={openExportDialog}
                onMakeLocal={requestSourceLocal}
                onPublish={publishSource}
                onRegister={canRegisterSources ? registerSource : undefined}
                onRemove={removeSource}
                onSelectSource={(sourceId) => catalogue.setActiveSourceId(sourceId)}
                onSettings={openSourceSettings}
                translateSourceVersion={translateSourceVersion}
              />
            </Tabs.Content>
          </Tabs.Root>
        ) : null}
      </VStack>

      <SourceCreateDialog
        creating={creating}
        onCreate={createSource}
        onOpenChange={setCreateOpen}
        open={createOpen}
      />

      {batch && (
        <SourceImportDialog
          batch={batch}
          busy={importing}
          onCancel={() => setBatch(undefined)}
          onConfirm={() => completeBatch(batch)}
          open
        />
      )}

      <SourceImportDialog
        busy={importing}
        dependencies={
          importDependencies && (
            <SourceDependenciesDialogContent
              missingDependencies={importDependencies.missingDependencies}
              onCancel={() => setDependencyPrompt(undefined)}
              onContinue={() => completeSourceDependencyPrompt(false)}
              onDownload={() => completeSourceDependencyPrompt(true)}
              registryDependencies={importDependencies.registryDependencies}
              source={importDependencies.source}
            />
          )
        }
        onCancel={() => {
          if (importDependencies) setDependencyPrompt(undefined);
          else setImportPrompt(undefined);
        }}
        onConfirm={completeSourceImport}
        open={!!(importPrompt || importDependencies)}
        source={importPrompt?.source}
      />

      {dependencyPrompt && !importDependencies && (
        <SourceDependenciesDialog
          missingDependencies={dependencyPrompt.missingDependencies}
          onCancel={() => setDependencyPrompt(undefined)}
          onContinue={() => completeSourceDependencyPrompt(false)}
          onDownload={() => completeSourceDependencyPrompt(true)}
          onOpenChange={(open) => {
            if (!open) setDependencyPrompt(undefined);
          }}
          open
          registryDependencies={dependencyPrompt.registryDependencies}
          source={dependencyPrompt.source}
        />
      )}

      {removalPrompt && (
        <SourceDependenciesDialog
          dependentSources={removalPrompt.dependentSources}
          missingDependencies={[]}
          mode="remove"
          onCancel={() => setRemovalPrompt(undefined)}
          onContinue={() => setRemovalPrompt(undefined)}
          onDownload={() => undefined}
          onOpenChange={(open) => {
            if (!open) setRemovalPrompt(undefined);
          }}
          onRemove={completeSourceRemoval}
          onRemoveResourceDecksChange={setRemoveSourceDecks}
          open
          registryDependencies={[]}
          removeResourceDecks={removeSourceDecks}
          resourceDeckCount={removalPrompt.resourceDeckCount}
          source={removalPrompt.source}
        />
      )}

      <ConfirmationDialog
        cancelText={t("cancel")}
        confirmText={
          confirmationPrompt?.action === "make-official"
            ? t("make_official.confirm_action")
            : t("make_local.confirm_action")
        }
        description={
          confirmationPrompt?.source
            ? confirmationPrompt.action === "make-official"
              ? ti("make_official.confirm", confirmationPrompt.source.code)
              : ti("make_local.confirm", confirmationPrompt.source.code)
            : ""
        }
        onCancel={() => setConfirmationPrompt(undefined)}
        onConfirm={confirmSourceAction}
        open={!!confirmationPrompt}
        title={
          confirmationPrompt?.action === "make-official"
            ? t("make_official.confirm_title")
            : t("make_local.confirm_title")
        }
      />

      <Dialog.Root
        lazyMount
        onOpenChange={({ open }) => {
          if (!open) closeExportDialog();
        }}
        open={!!exportSource}
        size="sm"
      >
        <Portal>
          <Dialog.Backdrop />
          <Dialog.Positioner>
            <Dialog.Content>
              <Dialog.Header>
                <Dialog.Title>{t(exportSource === "all" ? "export.all" : "export")}</Dialog.Title>
              </Dialog.Header>

              <Dialog.Body>
                <VStack align="flex-start" gap={4}>
                  <Text color="fg.muted" fontSize="sm">
                    {exportSource === "all"
                      ? ti("export.all_description", String(visibleSources.length))
                      : exportSource && ti("export.description", exportSource.code)}
                  </Text>

                  <Checkbox
                    label={t("export.include_private")}
                    onValueChange={setIncludePrivate}
                    value={includePrivate}
                  />
                </VStack>
              </Dialog.Body>

              <Dialog.Footer>
                <Dialog.ActionTrigger asChild>
                  <Button variant="outline">{t("cancel")}</Button>
                </Dialog.ActionTrigger>

                <Button onClick={exportSelectedSources}>{t("export")}</Button>
              </Dialog.Footer>

              <Dialog.CloseTrigger asChild>
                <CloseButton position="absolute" right={2} top={2} />
              </Dialog.CloseTrigger>
            </Dialog.Content>
          </Dialog.Positioner>
        </Portal>
      </Dialog.Root>
    </>
  );
}
