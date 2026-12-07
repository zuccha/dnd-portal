import {
  Badge,
  Box,
  Flex,
  Heading,
  HStack,
  Table,
  VisuallyHidden,
  VStack,
  Wrap,
} from "@chakra-ui/react";
import { ChevronDownIcon, ChevronRightIcon, Trash2Icon } from "lucide-react";
import { useCallback, useId, useMemo, useState, type ComponentType, type MouseEvent } from "react";
import { useNavigate } from "react-router";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { translate } from "~/i18n/i18n-string";
import type { ResourceDeckEntry } from "~/models/resource-decks/resource-deck-store";
import type { LocalizedResource } from "~/models/resources/localized-resource";
import type { Resource } from "~/models/resources/resource";
import type { ResourceFilters } from "~/models/resources/resource-filters";
import type { ResourceStore } from "~/models/resources/resource-store";
import { resourceDetailRoute } from "~/navigation/routes";
import Checkbox from "~/ui/checkbox";
import Icon from "~/ui/icon";
import IconButton from "~/ui/icon-button";
import Link from "~/ui/link";
import Select from "~/ui/select";
import { palettes, type Palette } from "~/utils/palette";
import ResourcesTableDescriptionRow from "../resource-modules/resources-table-description-row";
import type { ResourcesAlbumExtra } from "../resource-modules/resources-album";
import type { ResourcesContext } from "../resource-modules/resources-context";
import type { ResourcesTableExtra } from "../resource-modules/resources-table";

//------------------------------------------------------------------------------
// Resource Deck Group Props
//------------------------------------------------------------------------------

export type ResourceDeckGroupProps = {
  cardMode: "paginated" | "scroll";
  label: string;
  onRemove: (entry: ResourceDeckEntry) => void;
  resourceIds: string[];
  resourceReferences: Resource[];
  showImage: boolean;
  view: "cards" | "table";
  zoom: number;
};

//------------------------------------------------------------------------------
// Resource Deck Group Extra
//------------------------------------------------------------------------------

type ResourceDeckGroupExtra<R extends Resource, L extends LocalizedResource<R>> = {
  album: Omit<ResourcesAlbumExtra<R, L>, "path">;
  table: Pick<ResourcesTableExtra<R, L>, "columns" | "hasDescription">;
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
  context: ResourcesContext<R>,
  extra: ResourceDeckGroupExtra<R, L>,
) {
  const {
    defaultOrder,
    orderOptions,
    sortResources,
    useLocalizedResource,
    useResource,
    useResources,
  } = store;
  const { usePaletteName } = context;
  const { album, table } = extra;
  const { AlbumCard } = album;

  function ResourceDeckGroup({
    cardMode,
    label,
    onRemove,
    resourceIds,
    resourceReferences,
    showImage,
    view,
    zoom,
  }: ResourceDeckGroupProps) {
    const { lang, t } = useI18nLangContext(i18nContext);
    const palette = usePaletteName();
    const sortLabelId = useId();
    const [order, setOrder] = useState(defaultOrder);
    const resources = useResources(resourceIds);
    const sortedResources = useMemo(
      () => sortResources(resources, order, lang),
      [lang, order, resources],
    );
    const localizedOrderOptions = useMemo(
      () => orderOptions.map(({ label, value }) => ({ label: translate(label, lang), value })),
      [lang],
    );
    const tableView = view === "table";

    return (
      <VStack align="stretch" gap={3} mb={6}>
        <HStack
          justify="space-between"
          px={tableView ? 6 : undefined}
          pt={tableView ? 6 : undefined}
          wrap="wrap"
        >
          <Heading as="h2" size="md">
            {label}
          </Heading>
          <VisuallyHidden id={sortLabelId}>{`${t("sort_by")}: ${label}`}</VisuallyHidden>
          <Select.Enum
            ids={{ label: sortLabelId }}
            ml="auto"
            onValueChange={setOrder}
            options={localizedOrderOptions}
            size="sm"
            value={order}
            w="40"
          />
        </HStack>
        {tableView ? (
          <ResourceDeckTable
            lang={lang}
            onRemove={onRemove}
            resourceIds={sortedResources.map(({ id }) => id)}
            resourceReferences={resourceReferences}
          />
        ) : (
          <Wrap gap={4} justify="flex-start" w="full">
            {sortedResources.map(({ id }) => (
              <ResourceDeckCard
                cardMode={cardMode}
                key={id}
                onRemove={onRemove}
                palette={palettes[palette]}
                resourceId={id}
                resourceReferences={resourceReferences}
                showImage={showImage}
                zoom={zoom}
              />
            ))}
          </Wrap>
        )}
      </VStack>
    );
  }

  //------------------------------------------------------------------------------
  // Resource Deck Table
  //------------------------------------------------------------------------------

  function ResourceDeckTable({
    lang,
    onRemove,
    resourceIds,
    resourceReferences,
  }: Pick<ResourceDeckGroupProps, "onRemove" | "resourceIds" | "resourceReferences"> & {
    lang: string;
  }) {
    return (
      <Box minW={0} w="full">
        <Flex bgColor="bg.subtle" minW={0} overflow="auto" w="full">
          <Box bgColor="bg.subtle" minW="max-content" w="full">
            <Table.Root
              borderCollapse="separate"
              borderSpacing={0}
              showColumnBorder
              size="sm"
              stickyHeader
              variant="line"
            >
              <Table.Header>
                <Table.Row>
                  {table.columns.map(({ icon, key, label, ...rest }) => (
                    <Table.ColumnHeader
                      key={String(key)}
                      overflow="hidden"
                      textOverflow="ellipsis"
                      whiteSpace="nowrap"
                      {...rest}
                      borderColor="border"
                      borderTopWidth={1}
                    >
                      {icon ? <Icon Icon={icon} size="sm" /> : translate(label, lang)}
                    </Table.ColumnHeader>
                  ))}
                  <Table.ColumnHeader
                    borderColor="border"
                    borderTopWidth={1}
                    textAlign="center"
                    w="1%"
                  />
                </Table.Row>
              </Table.Header>
              <Table.Body>
                {resourceIds.map((resourceId) => (
                  <ResourceDeckTableRow
                    key={resourceId}
                    onRemove={onRemove}
                    resourceId={resourceId}
                    resourceReferences={resourceReferences}
                  />
                ))}
              </Table.Body>
            </Table.Root>
          </Box>
        </Flex>
      </Box>
    );
  }

  //------------------------------------------------------------------------------
  // Resource Deck Card
  //------------------------------------------------------------------------------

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
        h={`${AlbumCard.h}in`}
        onClick={selectPage}
        position="relative"
        w={`${AlbumCard.w}in`}
        zoom={zoom}
      >
        <AlbumCard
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

  //------------------------------------------------------------------------------
  // Resource Deck Table Row
  //------------------------------------------------------------------------------

  function ResourceDeckTableRow({
    onRemove,
    resourceId,
    resourceReferences,
  }: {
    onRemove: ResourceDeckGroupProps["onRemove"];
    resourceId: string;
    resourceReferences: Resource[];
  }) {
    const { t } = useI18nLangContext(i18nContext);
    const navigate = useNavigate();
    const resource = useResource(resourceId);
    const localizedResource = useLocalizedResource(resourceId);
    const [expanded, setExpanded] = useState(false);
    if (!resource || !localizedResource) return null;

    const { columns, hasDescription } = table;
    const expansionLabel = expanded ? t("description.hide") : t("description.show");
    const toggleExpanded = () => setExpanded((previous) => !previous);

    return (
      <>
        <Table.Row
          cursor={hasDescription ? "pointer" : undefined}
          onClick={hasDescription ? toggleExpanded : undefined}
        >
          {columns.map(({ icon: _icon, key, label: _label, ...rest }) => {
            const value = localizedResource[key];
            const displayValue =
              value &&
              typeof value === "object" &&
              "value" in value &&
              typeof value.value === "string"
                ? value.value
                : value;

            return (
              <Table.Cell
                key={String(key)}
                overflow="hidden"
                textOverflow="ellipsis"
                whiteSpace="nowrap"
                {...rest}
              >
                {key === "name" ? (
                  <HStack gap={2} minW={0}>
                    {localizedResource.is_virtual && (
                      <Badge colorPalette="orange" size="xs" variant="solid">
                        {t("temporary")}
                      </Badge>
                    )}
                    <Link
                      onClick={(event) => {
                        event.stopPropagation();
                        navigate(resourceDetailRoute(resource.kind, resource.id));
                      }}
                    >
                      {String(value) || t("name.missing")}
                    </Link>
                  </HStack>
                ) : typeof displayValue === "boolean" ? (
                  <Checkbox disabled mt={0.5} size="sm" value={displayValue} />
                ) : (
                  String(displayValue) || "-"
                )}
              </Table.Cell>
            );
          })}
          <Table.Cell textAlign="center" w="1%" whiteSpace="nowrap">
            {hasDescription && (
              <IconButton
                aria-expanded={expanded}
                aria-label={expansionLabel}
                Icon={expanded ? ChevronDownIcon : ChevronRightIcon}
                label={expansionLabel}
                onClick={(event) => {
                  event.stopPropagation();
                  toggleExpanded();
                }}
                size="2xs"
                variant="ghost"
              />
            )}
            <IconButton
              Icon={Trash2Icon}
              colorPalette="red"
              label={t("remove")}
              onClick={(event) => {
                event.stopPropagation();
                onRemove({ id: resource.id, kind: resource.kind });
              }}
              size="2xs"
              variant="ghost"
            />
          </Table.Cell>
        </Table.Row>
        {hasDescription && expanded && (
          <ResourcesTableDescriptionRow
            columnCount={columns.length + 1}
            description={localizedResource.description}
            resourceReferences={resourceReferences}
          />
        )}
      </>
    );
  }

  return ResourceDeckGroup satisfies ComponentType<ResourceDeckGroupProps>;
}

//------------------------------------------------------------------------------
// I18n Context
//------------------------------------------------------------------------------

const i18nContext = {
  "description.hide": {
    en: "Hide description",
    it: "Nascondi descrizione",
  },
  "description.show": {
    en: "Show description",
    it: "Mostra descrizione",
  },
  "name.missing": {
    en: "<Unnamed>",
    it: "<Senza Nome>",
  },
  "remove": {
    en: "Remove from deck",
    it: "Rimuovi dal mazzo",
  },
  "sort_by": {
    en: "Sort by",
    it: "Ordina per",
  },
  "temporary": {
    en: "Temporary",
    it: "Temporanea",
  },
};
