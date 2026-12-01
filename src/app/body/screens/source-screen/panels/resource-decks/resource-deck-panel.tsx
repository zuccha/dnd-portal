import { Heading, HStack, Input, Separator, VStack } from "@chakra-ui/react";
import { Grid2X2Icon, ListIcon, SlidersHorizontalIcon, Trash2Icon } from "lucide-react";
import { useMemo, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router";
import ResourceDecksEmpty from "~/app/body/resource-decks/resource-decks-empty";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { useActiveSourceId, useActiveSourceReferenceResources } from "~/models/catalogue/catalogue";
import { resourceDeckStore } from "~/models/resource-decks/resource-deck-store";
import { useResourceKindOptions, type ResourceKind } from "~/models/types/resource-kind";
import { Route } from "~/navigation/routes";
import BinaryButton, { type BinaryButtonProps } from "~/ui/binary-button";
import CaptionInput from "~/ui/caption-input";
import Checkbox from "~/ui/checkbox";
import ConfirmationDialog from "~/ui/confirmation-dialog";
import IconButton from "~/ui/icon-button";
import InclusionSelect from "~/ui/inclusion-select";
import NumberInput from "~/ui/number-input";
import Section from "~/ui/section";
import Select from "~/ui/select";
import { resourceModules } from "../../../../resource-modules/resource-modules";
import { useRightPanelCollapsed, useRightPanelSetCollapsed } from "../../right-panel-state";
import { resourcePanelTranslations } from "../panel-translations";

//------------------------------------------------------------------------------
// Resource Deck Panel
//------------------------------------------------------------------------------

export default function ResourceDeckPanel() {
  const { deckId = "" } = useParams();
  const navigate = useNavigate();
  const sourceId = useActiveSourceId();
  const decks = resourceDeckStore.useResourceDecks(sourceId ?? "");
  const deck = decks.find(({ id }) => id === deckId);
  const resources = useActiveSourceReferenceResources();
  const kindOptions = useResourceKindOptions();
  const { t: translateRoute } = useI18nLangContext(resourcePanelTranslations);
  const { t } = useI18nLangContext(i18nContext);
  const collapsed = useRightPanelCollapsed();
  const setCollapsed = useRightPanelSetCollapsed();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const entriesByKind = useMemo(() => {
    const entries = new Map<ResourceKind, string[]>();
    for (const entry of deck?.entries ?? []) {
      const ids = entries.get(entry.kind) ?? [];
      ids.push(entry.id);
      entries.set(entry.kind, ids);
    }
    return entries;
  }, [deck?.entries]);
  const hasIncludedKinds = Object.values(deck?.kind_filter ?? {}).includes(true);
  const visibleModules = resourceModules.filter(({ kind }) =>
    hasIncludedKinds ? deck?.kind_filter[kind] === true : deck?.kind_filter[kind] !== false,
  );
  const visibleResourceCount = visibleModules.reduce(
    (count, { kind }) => count + (entriesByKind.get(kind)?.length ?? 0),
    0,
  );
  const kindFilterOptions = kindOptions.map(({ value }) => ({
    label: translateRoute(resourceRouteByKind[value]),
    value,
  }));

  if (!sourceId) return <Navigate replace to={Route.Sources} />;
  if (!deck) return <Navigate replace to={Route.ResourceDecks} />;

  return (
    <HStack align="stretch" flex={1} gap={0} h="full" minW={0} overflow="hidden">
      <VStack
        align="stretch"
        flex={1}
        gap={0}
        h="full"
        minW={0}
        overflow="auto"
        p={deck.view === "table" ? 0 : 6}
      >
        {deck.entries.length === 0 ? (
          <ResourceDecksEmpty subtitle={t("empty.subtitle")} title={t("empty.title")} />
        ) : visibleResourceCount === 0 ? (
          <ResourceDecksEmpty
            subtitle={t("filtered_empty.subtitle")}
            title={t("filtered_empty.title")}
          />
        ) : (
          visibleModules.map((module) => {
            const resourceIds = entriesByKind.get(module.kind) ?? [];
            if (!resourceIds.length) return null;
            return (
              <VStack align="stretch" gap={deck.view === "table" ? 0 : 3} key={module.kind} mb={6}>
                <Heading
                  mb={deck.view === "table" ? 3 : undefined}
                  px={deck.view === "table" ? 6 : undefined}
                  pt={deck.view === "table" ? 6 : undefined}
                  size="md"
                >
                  {translateRoute(resourceRouteByKind[module.kind])}
                </Heading>
                <module.DeckGroup
                  onRemove={(entry) =>
                    resourceDeckStore.removeResourceFromDeck(sourceId, deck.id, entry)
                  }
                  cardMode={deck.card_mode}
                  resourceIds={resourceIds}
                  resourceReferences={resources}
                  showImage={deck.show_image}
                  view={deck.view}
                  zoom={deck.zoom}
                />
              </VStack>
            );
          })
        )}
      </VStack>

      <VStack
        align="stretch"
        bg="bg"
        borderLeftWidth={1}
        display={collapsed ? { base: "none", md: "flex" } : "flex"}
        flexShrink={0}
        h="full"
        minW={0}
        position={{ base: "absolute", md: "relative" }}
        right={0}
        top={0}
        w={collapsed ? "2rem" : "15rem"}
        zIndex="docked"
      >
        <IconButton
          Icon={SlidersHorizontalIcon}
          bgColor="bg"
          display={{ base: "none", md: "inline-flex" }}
          label={collapsed ? t("sidebar.open") : t("sidebar.close")}
          left={0}
          onClick={() => setCollapsed((previous) => !previous)}
          position="absolute"
          size="sm"
          tooltipPositioning={{ placement: "left" }}
          top={5}
          transform="translateX(-50%)"
          variant="outline"
          zIndex="docked"
        />
        <VStack
          display={collapsed ? "none" : "flex"}
          flex={1}
          minH={0}
          overflowY="auto"
          pb={4}
          pt={2}
          separator={<Separator w="full" />}
          w="full"
        >
          <Section
            action={
              <IconButton
                Icon={Trash2Icon}
                colorPalette="red"
                label={t("delete")}
                onClick={() => setDeleteDialogOpen(true)}
                size="xs"
                variant="ghost"
              />
            }
            title={t("details")}
          >
            <CaptionInput caption={t("name")} w="full">
              <Input
                onChange={(event) =>
                  resourceDeckStore.renameResourceDeck(sourceId, deck.id, event.target.value)
                }
                size="sm"
                value={deck.name}
                w="full"
              />
            </CaptionInput>
          </Section>
          <Section
            action={
              <BinaryButton
                labels={[t("list"), t("cards")]}
                onValueChange={(view) =>
                  resourceDeckStore.setResourceDeckView(sourceId, deck.id, view)
                }
                options={viewOptions}
                value={deck.view}
                zoom={0.8}
              />
            }
            title={t("display")}
          >
            {deck.view === "cards" && (
              <VStack align="flex-start" w="full">
                <CaptionInput caption={t("zoom")} w="full">
                  <NumberInput
                    formatOptions={{ style: "percent" }}
                    max={2}
                    min={0.2}
                    onValueChange={(zoom) =>
                      resourceDeckStore.setResourceDeckZoom(sourceId, deck.id, zoom)
                    }
                    size="sm"
                    step={0.1}
                    value={deck.zoom * 100}
                    w="full"
                  />
                </CaptionInput>
                <CaptionInput caption={t("card_mode")} w="full">
                  <Select.Enum
                    onValueChange={(cardMode) =>
                      resourceDeckStore.setResourceDeckCardMode(sourceId, deck.id, cardMode)
                    }
                    options={cardModeOptions.map(({ label, value }) => ({
                      label: t(label),
                      value,
                    }))}
                    size="sm"
                    value={deck.card_mode}
                    w="full"
                  />
                </CaptionInput>
                <Checkbox
                  label={t("show_images")}
                  onValueChange={(showImage) =>
                    resourceDeckStore.setResourceDeckShowImage(sourceId, deck.id, showImage)
                  }
                  value={deck.show_image}
                />
              </VStack>
            )}
          </Section>
          <Section title={t("filters")}>
            <CaptionInput caption={t("resources")} w="full">
              <InclusionSelect
                includes={deck.kind_filter}
                onValueChange={(partial) => {
                  for (const [kind, include] of Object.entries(partial)) {
                    resourceDeckStore.setResourceDeckKindFilter(
                      sourceId,
                      deck.id,
                      kind as ResourceKind,
                      include,
                    );
                  }
                }}
                options={kindFilterOptions}
                placeholder={t("resources")}
                size="sm"
                w="full"
              />
            </CaptionInput>
          </Section>
        </VStack>
      </VStack>
      <ConfirmationDialog
        cancelText={t("cancel")}
        confirmText={t("delete")}
        description={t("delete.description")}
        onCancel={() => setDeleteDialogOpen(false)}
        onConfirm={() => {
          resourceDeckStore.deleteResourceDeck(sourceId, deck.id);
          setDeleteDialogOpen(false);
          navigate(Route.ResourceDecks, { replace: true });
        }}
        open={deleteDialogOpen}
        title={t("delete.title")}
      />
    </HStack>
  );
}

//------------------------------------------------------------------------------
// Resource Route By Kind
//------------------------------------------------------------------------------

const resourceRouteByKind = Object.fromEntries(
  resourceModules.map(({ kind, path }) => [kind, path]),
) as Record<ResourceKind, string>;

//------------------------------------------------------------------------------
// View Options
//------------------------------------------------------------------------------

const viewOptions: BinaryButtonProps<"table", "cards">["options"] = [
  { Icon: ListIcon, value: "table" },
  { Icon: Grid2X2Icon, value: "cards" },
];

//------------------------------------------------------------------------------
// Card Mode Options
//------------------------------------------------------------------------------

const cardModeOptions = [
  { label: "card_mode_scroll", value: "scroll" },
  { label: "card_mode_paginated", value: "paginated" },
] as const;

//------------------------------------------------------------------------------
// I18n Context
//------------------------------------------------------------------------------

const i18nContext = {
  "cancel": { en: "Cancel", it: "Annulla" },
  "card_mode": { en: "Card mode", it: "Modalità carte" },
  "card_mode_paginated": { en: "Paginated", it: "Paginata" },
  "card_mode_scroll": { en: "Scrollable", it: "Scorrevole" },
  "cards": { en: "Cards", it: "Carte" },
  "delete": { en: "Delete", it: "Elimina" },
  "delete.description": {
    en: "This deck and its contents will be deleted. This action cannot be undone.",
    it: "Il mazzo e il suo contenuto verranno eliminati. L'azione non può essere annullata.",
  },
  "delete.title": { en: "Delete deck?", it: "Eliminare il mazzo?" },
  "details": { en: "Deck", it: "Mazzo" },
  "display": { en: "Display", it: "Vista" },
  "empty.subtitle": {
    en: "Add resources to this deck to see them here.",
    it: "Aggiungi risorse al mazzo per visualizzarle qui.",
  },
  "empty.title": { en: "This deck is empty", it: "Questo mazzo è vuoto" },
  "filtered_empty.subtitle": {
    en: "Choose different resource types in the sidebar.",
    it: "Scegli altri tipi di risorsa nella barra laterale.",
  },
  "filtered_empty.title": {
    en: "No resources match the selected types",
    it: "Nessuna risorsa corrisponde ai tipi selezionati",
  },
  "filters": { en: "Filters", it: "Filtri" },
  "list": { en: "List", it: "Lista" },
  "name": { en: "Name", it: "Nome" },
  "resources": { en: "Resources", it: "Risorse" },
  "sidebar.close": { en: "Close sidebar", it: "Chiudi sidebar" },
  "sidebar.open": { en: "Open sidebar", it: "Apri sidebar" },
  "show_images": { en: "Show images", it: "Mostra immagini" },
  "zoom": { en: "Zoom", it: "Zoom" },
};
