import { Badge, Box, Theme, VStack } from "@chakra-ui/react";
import { EditIcon, FolderPlusIcon, PrinterIcon, SaveIcon, Trash2Icon } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { useI18nLang } from "~/i18n/i18n-lang";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { translate } from "~/i18n/i18n-string";
import SquareCheckIcon from "~/icons/square-check-icon";
import SquareIcon from "~/icons/square-icon";
import { useActiveSourceId, useSourceEditable } from "~/models/catalogue/catalogue";
import { printDeck } from "~/models/print-deck/print-deck-store";
import { openResourceDeckAddDialog } from "~/models/resource-decks/resource-deck-dialog-request";
import type { LocalizedResource } from "~/models/resources/localized-resource";
import type { Resource } from "~/models/resources/resource";
import type { ResourceFilters } from "~/models/resources/resource-filters";
import type { ResourceStore } from "~/models/resources/resource-store";
import { localizedResourceUnionSchema } from "~/models/resources/resource-union";
import IconButton from "~/ui/icon-button";
import PokerCard from "~/ui/poker-card";
import { toaster } from "~/ui/toaster";
import { clamp } from "~/utils/math";
import { type Palette, defaultPalette } from "~/utils/palette";
import { useResourceDelete } from "./resource-delete";
import type { ResourceAction } from "./resource-action";
import type {
  ResourcePokerCardPlaceholderProps,
  ResourcePokerCardProps,
} from "./resource-poker-card";
import type { ResourcesContext } from "./resources-context";

//------------------------------------------------------------------------------
// Resource Card Interactive Extra
//------------------------------------------------------------------------------

export type ResourceCardInteractiveExtra<R extends Resource, L extends LocalizedResource<R>> = {
  AlbumCard: React.FC<
    Omit<ResourcePokerCardProps<R, L>, "afterDetails" | "beforeDetails" | "firstPageInfo">
  > & {
    Placeholder: React.FC<ResourcePokerCardPlaceholderProps>;
    h: number;
    w: number;
  };
  actions?: ResourceAction<R>[];
  path: string;
};

//------------------------------------------------------------------------------
// Create Resource Card Interactive
//------------------------------------------------------------------------------

export type ResourceCardInteractiveProps = {
  palette?: Palette;
  resourceReferences?: Resource[];
  resourceId: string;
  zoom?: number;
};

export type ResourceCardInteractivePlaceholderProps = {
  palette?: Palette;
  resourceId: string;
  zoom?: number;
};

export function createResourceCardInteractive<
  R extends Resource,
  L extends LocalizedResource<R>,
  F extends ResourceFilters,
>(
  store: ResourceStore<R, L, F>,
  context: ResourcesContext<R>,
  extra: ResourceCardInteractiveExtra<R, L>,
) {
  const { setResourceSelection, useLocalizedResource, useResource, useResourceSelection } = store;

  const AlbumCard = extra.AlbumCard;
  const { useCardMode, usePaletteName, useShowImage } = context;

  function ResourcesAlbumCardInteractive({
    palette = defaultPalette,
    resourceReferences,
    resourceId,
    zoom,
  }: ResourceCardInteractiveProps) {
    const resource = useResource(resourceId);
    const localizedResource = useLocalizedResource(resourceId);
    if (!resource || !localizedResource) return null;

    return (
      <ResourcesAlbumCardInteractiveContent
        palette={palette}
        localizedResource={localizedResource}
        resourceReferences={resourceReferences}
        resource={resource}
        zoom={zoom}
      />
    );
  }

  //------------------------------------------------------------------------------
  // Resources Album Card Interactive Content
  //------------------------------------------------------------------------------

  function ResourcesAlbumCardInteractiveContent({
    palette = defaultPalette,
    localizedResource,
    resourceReferences,
    resource,
    zoom,
  }: Omit<ResourceCardInteractiveProps, "resourceId"> & {
    localizedResource: L;
    resourceReferences?: Resource[];
    resource: R;
  }) {
    const { lang, t } = useI18nLangContext(i18nContext);
    const navigate = useNavigate();
    const activeSourceId = useActiveSourceId();
    const sourceEditable = useSourceEditable(localizedResource.source_id);
    const paletteName = usePaletteName();
    const deleteResource = useResourceDelete(
      store,
      resource,
      localizedResource.name,
      sourceEditable,
    );
    const visibleActions =
      extra.actions?.filter(({ isVisible }) => !isVisible || isVisible(resource)) ?? [];

    const cardMode = useCardMode();
    const [selectedPageIndex, setSelectedPageIndex] = useState(0);
    const pageCountRef = useRef(0);
    const handlePageCountChange = useCallback((count: number | undefined) => {
      pageCountRef.current = count ?? 0;
    }, []);

    const showImage = useShowImage();

    const pointerDownRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

    const cycleLeft = useCallback(() => {
      setSelectedPageIndex((prev) => {
        const last = Math.max(0, pageCountRef.current - 1);
        const next = prev > 0 ? prev - 1 : last;
        return clamp(next, 0, last);
      });
    }, []);

    const cycleRight = useCallback(() => {
      setSelectedPageIndex((prev) => {
        const count = pageCountRef.current;
        if (count <= 0) return prev;
        return (prev + 1) % count;
      });
    }, []);

    const selected = useResourceSelection(resource.id);

    const edit = useCallback(() => {
      if (!sourceEditable) return;
      context.setEditedResource(resource);
    }, [resource, sourceEditable]);

    const openDetails = useCallback(() => {
      navigate(`${extra.path}/${encodeURIComponent(resource.id)}`);
    }, [navigate, resource.id]);

    const addToPrintDeck = useCallback(() => {
      printDeck.addEntry({
        lang,
        palette_name: paletteName,
        resource: localizedResourceUnionSchema.parse(localizedResource),
      });

      toaster.success({
        description: localizedResource.name,
        title: t("print_deck.added"),
      });
    }, [lang, localizedResource, paletteName, t]);

    const addToResourceDeck = useCallback(() => {
      if (!activeSourceId) return;
      openResourceDeckAddDialog(activeSourceId, [
        { id: resource.id, kind: resource.kind, name: localizedResource.name },
      ]);
    }, [activeSourceId, localizedResource.name, resource.id, resource.kind]);

    const makePersistent = useCallback(async () => {
      const error = await store.setResourceTemporary(localizedResource.id, false);
      return error
        ? toaster.error({
            description: t("persistent.error.description"),
            title: t("persistent.error.title"),
          })
        : toaster.success({
            description: localizedResource.name,
            title: t("persistent.done"),
          });
    }, [localizedResource.id, localizedResource.name, t]);

    return (
      <Box
        className="group"
        h={`${AlbumCard.h}in`}
        onPointerDown={
          cardMode === "paginated"
            ? (e) => {
                pointerDownRef.current = { x: e.clientX, y: e.clientY };
              }
            : undefined
        }
        onPointerUp={
          cardMode === "paginated"
            ? (e) => {
                const dx = Math.abs(e.clientX - pointerDownRef.current.x);
                const dy = Math.abs(e.clientY - pointerDownRef.current.y);
                const selection = window.getSelection()?.toString() ?? "";
                if (selection) return;
                if (dx > 4 || dy > 4) return;
                const el = e.currentTarget;
                const rect = el.getBoundingClientRect();
                const isLeft = e.clientX < rect.left + rect.width / 2;
                if (isLeft) cycleLeft();
                else cycleRight();
              }
            : undefined
        }
        position="relative"
        w={`${AlbumCard.w}in`}
        zoom={zoom}
      >
        <AlbumCard
          left={0}
          localizedResource={localizedResource}
          mode={cardMode}
          onNameClick={openDetails}
          onPageCountChange={handlePageCountChange}
          palette={palette}
          position="absolute"
          resourceReferences={resourceReferences}
          selectedPageIndex={selectedPageIndex}
          showImage={showImage}
          top={0}
        />
        <Theme appearance="light">
          {localizedResource.is_virtual && (
            <Badge
              colorPalette="orange"
              position="absolute"
              right="50%"
              size="xs"
              top={0}
              transform="translate(50%, -50%)"
              variant="solid"
              zIndex={1}
            >
              {t("temporary")}
            </Badge>
          )}
          <VStack
            _groupHover={{ visibility: "visible" }}
            gap={1}
            left={PokerCard.rem0500}
            position="absolute"
            top={PokerCard.rem0500}
            visibility="hidden"
            zIndex={2}
          >
            {sourceEditable && (
              <IconButton
                Icon={EditIcon}
                _disabled={{ bgColor: "fg.subtle", opacity: 1 }}
                className="light"
                label={t("edit")}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  edit();
                }}
                size="2xs"
                tooltipPositioning={{ placement: "right" }}
              />
            )}

            <IconButton
              Icon={PrinterIcon}
              _disabled={{ bgColor: "fg.subtle", opacity: 1 }}
              className="light"
              label={t("print_deck.add")}
              onPointerDown={(e) => {
                e.stopPropagation();
                addToPrintDeck();
              }}
              size="2xs"
              tooltipPositioning={{ placement: "right" }}
            />

            {activeSourceId && (
              <IconButton
                Icon={FolderPlusIcon}
                _disabled={{ bgColor: "fg.subtle", opacity: 1 }}
                className="light"
                label={t("resource_deck.add")}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  addToResourceDeck();
                }}
                size="2xs"
                tooltipPositioning={{ placement: "right" }}
              />
            )}

            {sourceEditable && localizedResource.is_virtual && (
              <IconButton
                Icon={SaveIcon}
                _disabled={{ bgColor: "fg.subtle", opacity: 1 }}
                className="light"
                label={t("persistent.make")}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  void makePersistent();
                }}
                size="2xs"
                tooltipPositioning={{ placement: "right" }}
              />
            )}

            {sourceEditable &&
              visibleActions.map((action, i) => {
                const ActionIcon = action.icon;
                const disabled = action.isDisabled?.(resource) ?? false;
                return (
                  <IconButton
                    Icon={ActionIcon}
                    _disabled={{ bgColor: "fg.subtle", opacity: 1 }}
                    className="light"
                    disabled={disabled}
                    key={i}
                    label={translate(action.label, lang)}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      if (!disabled) void action.onClick(resource);
                    }}
                    size="2xs"
                    tooltipPositioning={{ placement: "right" }}
                  />
                );
              })}

            {sourceEditable && (
              <IconButton
                Icon={Trash2Icon}
                _disabled={{ bgColor: "fg.subtle", opacity: 1 }}
                className="light"
                colorPalette="red"
                label={t("remove")}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  deleteResource.requestDelete();
                }}
                size="2xs"
                tooltipPositioning={{ placement: "right" }}
              />
            )}
          </VStack>

          <IconButton
            Icon={selected ? SquareCheckIcon : SquareIcon}
            _disabled={{ bgColor: "fg.subtle", opacity: 1 }}
            _groupHover={{ visibility: "visible" }}
            label={selected ? t("selection.deselect") : t("selection.select")}
            onPointerDown={(e) => {
              e.stopPropagation();
              setResourceSelection(resource.id, !selected);
            }}
            position="absolute"
            right={PokerCard.rem0500}
            size="2xs"
            top={PokerCard.rem0500}
            variant="plain"
            visibility={selected ? "visible" : "hidden"}
            zIndex={2}
          />
        </Theme>
        {deleteResource.dialog}
      </Box>
    );
  }

  function ResourcesAlbumCardInteractivePlaceholder({
    palette = defaultPalette,
    resourceId,
    zoom,
  }: ResourceCardInteractivePlaceholderProps) {
    const [lang] = useI18nLang();
    const resource = useResource(resourceId);
    if (!resource) return null;
    const name = translate(resource.name, lang);

    return <AlbumCard.Placeholder name={name} palette={palette} zoom={zoom} />;
  }

  ResourcesAlbumCardInteractive.Placeholder = ResourcesAlbumCardInteractivePlaceholder;
  ResourcesAlbumCardInteractive.h = AlbumCard.h;
  ResourcesAlbumCardInteractive.w = AlbumCard.w;

  return ResourcesAlbumCardInteractive;
}

//------------------------------------------------------------------------------
// I18n Context
//------------------------------------------------------------------------------

const i18nContext = {
  "actions": {
    en: "Actions",
    it: "Azioni",
  },
  "edit": {
    en: "Edit",
    it: "Modifica",
  },
  "persistent.done": {
    en: "Resource made persistent",
    it: "Risorsa resa persistente",
  },
  "persistent.error.description": {
    en: "The resource could not be made persistent.",
    it: "La risorsa non può essere resa persistente.",
  },
  "persistent.error.title": {
    en: "Persistence failed",
    it: "Persistenza fallita",
  },
  "persistent.make": {
    en: "Make persistent",
    it: "Rendi persistente",
  },
  "print_deck.add": {
    en: "Add to print deck",
    it: "Aggiungi al mazzo di stampa",
  },
  "print_deck.added": {
    en: "Added to print deck",
    it: "Aggiunto al mazzo di stampa",
  },
  "resource_deck.add": {
    en: "Add to deck",
    it: "Aggiungi a un mazzo",
  },
  "remove": {
    en: "Delete",
    it: "Elimina",
  },
  "selection.deselect": {
    en: "Deselect",
    it: "Deseleziona",
  },
  "selection.select": {
    en: "Select",
    it: "Seleziona",
  },
  "temporary": {
    en: "Temporary",
    it: "Temporanea",
  },
};
