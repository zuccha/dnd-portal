import { Box, Table, Wrap } from "@chakra-ui/react";
import { Trash2Icon } from "lucide-react";
import { useCallback, useState, type ComponentType, type MouseEvent } from "react";
import { useNavigate } from "react-router";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { ResourceDeckEntry } from "~/models/resource-decks/resource-deck-store";
import type { LocalizedResource } from "~/models/resources/localized-resource";
import type { Resource } from "~/models/resources/resource";
import type { ResourceFilters } from "~/models/resources/resource-filters";
import type { ResourceStore } from "~/models/resources/resource-store";
import { resourceDetailRoute } from "~/navigation/routes";
import IconButton from "~/ui/icon-button";
import Link from "~/ui/link";
import { palettes, type Palette } from "~/utils/palette";
import type { ResourcesAlbumExtra } from "../resource-modules/resources-album";
import type { ResourcesContext } from "../resource-modules/resources-context";

//------------------------------------------------------------------------------
// Resource Deck Group Props
//------------------------------------------------------------------------------

export type ResourceDeckGroupProps = {
  cardMode: "paginated" | "scroll";
  onRemove: (entry: ResourceDeckEntry) => void;
  resourceIds: string[];
  resourceReferences: Resource[];
  showImage: boolean;
  view: "cards" | "table";
  zoom: number;
};

//------------------------------------------------------------------------------
// Resource Deck Card Props
//------------------------------------------------------------------------------

type ResourceDeckCardProps = {
  cardMode: ResourceDeckGroupProps["cardMode"];
  onRemove: ResourceDeckGroupProps["onRemove"];
  palette: Palette;
  resourceId: string;
  resourceReferences: Resource[];
  showImage: ResourceDeckGroupProps["showImage"];
  zoom: ResourceDeckGroupProps["zoom"];
};

//------------------------------------------------------------------------------
// Create Resource Deck Group
//------------------------------------------------------------------------------

export function createResourceDeckGroup<
  R extends Resource,
  L extends LocalizedResource<R>,
  F extends ResourceFilters,
>(
  store: ResourceStore<R, L, F>,
  Card: ResourcesAlbumExtra<R, L>["AlbumCard"],
  usePaletteName: ResourcesContext<R>["usePaletteName"],
) {
  const { useLocalizedResource, useResource } = store;

  function ResourceDeckGroup({
    cardMode,
    onRemove,
    resourceIds,
    resourceReferences,
    showImage,
    view,
    zoom,
  }: ResourceDeckGroupProps) {
    const { t } = useI18nLangContext(i18nContext);
    const palette = usePaletteName();

    if (view === "cards")
      return (
        <Wrap gap={4} justify="flex-start" w="full">
          {resourceIds.map((resourceId) => (
            <ResourceDeckCard
              key={resourceId}
              cardMode={cardMode}
              onRemove={onRemove}
              palette={palettes[palette]}
              resourceId={resourceId}
              resourceReferences={resourceReferences}
              showImage={showImage}
              zoom={zoom}
            />
          ))}
        </Wrap>
      );

    return (
      <Table.Root size="sm" variant="line">
        <Table.Header>
          <Table.Row>
            <Table.ColumnHeader>{t("name")}</Table.ColumnHeader>
            <Table.ColumnHeader>{t("source")}</Table.ColumnHeader>
            <Table.ColumnHeader />
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {resourceIds.map((resourceId) => (
            <ResourceDeckTableRow key={resourceId} onRemove={onRemove} resourceId={resourceId} />
          ))}
        </Table.Body>
      </Table.Root>
    );
  }

  function ResourceDeckCard({
    cardMode,
    onRemove,
    palette,
    resourceId,
    resourceReferences,
    showImage,
    zoom,
  }: ResourceDeckCardProps) {
    const { t } = useI18nLangContext(i18nContext);
    const resource = useResource(resourceId);
    const localizedResource = useLocalizedResource(resourceId);
    const [pageCount, setPageCount] = useState(1);
    const [selectedPageIndex, setSelectedPageIndex] = useState(0);
    const onPageCountChange = useCallback((count: number | undefined) => {
      if (count === undefined) return;
      const nextPageCount = Math.max(count, 1);
      setPageCount(nextPageCount);
      setSelectedPageIndex((index) => Math.min(index, nextPageCount - 1));
    }, []);

    const selectPage = useCallback(
      (event: MouseEvent<HTMLDivElement>) => {
        if (cardMode !== "paginated" || pageCount <= 1) return;
        if (window.getSelection()?.toString()) return;

        const { left, width } = event.currentTarget.getBoundingClientRect();
        const direction = event.clientX < left + width / 2 ? -1 : 1;
        setSelectedPageIndex((index) => (index + direction + pageCount) % pageCount);
      },
      [cardMode, pageCount],
    );

    if (!resource || !localizedResource) return null;

    return (
      <Box
        className="group"
        h={`${Card.h}in`}
        onClick={selectPage}
        position="relative"
        w={`${Card.w}in`}
        zoom={zoom}
      >
        <Card
          left={0}
          localizedResource={localizedResource}
          mode={cardMode}
          onPageCountChange={onPageCountChange}
          palette={palette}
          position="absolute"
          resourceReferences={resourceReferences}
          selectedPageIndex={selectedPageIndex}
          showImage={showImage}
          top={0}
        />
        <IconButton
          _groupHover={{ visibility: "visible" }}
          Icon={Trash2Icon}
          colorPalette="red"
          label={t("remove")}
          onClick={(event) => {
            event.stopPropagation();
            onRemove({ id: resource.id, kind: resource.kind });
          }}
          position="absolute"
          left={2}
          size="2xs"
          top={2}
          visibility="hidden"
          zIndex={3}
        />
      </Box>
    );
  }

  function ResourceDeckTableRow({
    onRemove,
    resourceId,
  }: {
    onRemove: ResourceDeckGroupProps["onRemove"];
    resourceId: string;
  }) {
    const { t } = useI18nLangContext(i18nContext);
    const navigate = useNavigate();
    const resource = useResource(resourceId);
    const localizedResource = useLocalizedResource(resourceId);
    if (!resource || !localizedResource) return null;

    return (
      <Table.Row>
        <Table.Cell>
          <Link onClick={() => navigate(resourceDetailRoute(resource.kind, resource.id))}>
            {localizedResource.name || t("name.missing")}
          </Link>
        </Table.Cell>
        <Table.Cell>{localizedResource.source_code}</Table.Cell>
        <Table.Cell textAlign="right">
          <IconButton
            Icon={Trash2Icon}
            colorPalette="red"
            label={t("remove")}
            onClick={() => onRemove({ id: resource.id, kind: resource.kind })}
            size="xs"
            variant="ghost"
          />
        </Table.Cell>
      </Table.Row>
    );
  }

  return ResourceDeckGroup satisfies ComponentType<ResourceDeckGroupProps>;
}

//------------------------------------------------------------------------------
// I18n Context
//------------------------------------------------------------------------------

const i18nContext = {
  "name": {
    en: "Name",
    it: "Nome",
  },
  "name.missing": {
    en: "<Unnamed>",
    it: "<Senza Nome>",
  },
  "remove": {
    en: "Remove from deck",
    it: "Rimuovi dal mazzo",
  },
  "source": {
    en: "Source",
    it: "Fonte",
  },
};
