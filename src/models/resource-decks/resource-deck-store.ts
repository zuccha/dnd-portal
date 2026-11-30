import { useMemo } from "react";
import z from "zod";
import { i18nStringSchema } from "~/i18n/i18n-string";
import type { Source } from "~/models/catalogue/source";
import { createLocalStore } from "~/store/local-store";
import { createUuid } from "~/utils/uuid";
import { resourceKindSchema, type ResourceKind } from "../types/resource-kind";

//------------------------------------------------------------------------------
// Resource Deck Entry
//------------------------------------------------------------------------------

export const resourceDeckEntrySchema = z.object({
  id: z.uuid(),
  kind: resourceKindSchema,
});

export type ResourceDeckEntry = z.infer<typeof resourceDeckEntrySchema>;

//------------------------------------------------------------------------------
// Resource Deck
//------------------------------------------------------------------------------

export const resourceDeckSchema = z.object({
  card_mode: z.enum(["paginated", "scroll"]).default("scroll"),
  entries: z.array(resourceDeckEntrySchema),
  id: z.uuid(),
  kind_filter: z.partialRecord(resourceKindSchema, z.boolean()).default({}),
  name: z.string(),
  source: z
    .object({
      code: z.string(),
      name: i18nStringSchema,
    })
    .optional(),
  show_image: z.boolean().default(true),
  view: z.enum(["cards", "table"]).default("cards"),
  zoom: z.number().default(1.3),
});

export type ResourceDeck = z.infer<typeof resourceDeckSchema>;

//------------------------------------------------------------------------------
// Resource Deck Store
//------------------------------------------------------------------------------

const resourceDecksBySourceStore = createLocalStore(
  "source.resource_decks",
  {},
  z.record(z.string(), z.array(resourceDeckSchema)).parse,
);

//------------------------------------------------------------------------------
// Use Resource Decks
//------------------------------------------------------------------------------

function useResourceDecks(sourceId: string): ResourceDeck[] {
  const decksBySource = resourceDecksBySourceStore.useValue();
  return useMemo(() => decksBySource[sourceId] ?? [], [decksBySource, sourceId]);
}

//------------------------------------------------------------------------------
// Use All Resource Decks
//------------------------------------------------------------------------------

function useAllResourceDecks(): Record<string, ResourceDeck[]> {
  return resourceDecksBySourceStore.useValue();
}

//------------------------------------------------------------------------------
// Get Resource Decks
//------------------------------------------------------------------------------

function getResourceDecks(sourceId: string): ResourceDeck[] {
  return resourceDecksBySourceStore.get()[sourceId] ?? [];
}

//------------------------------------------------------------------------------
// Create Resource Deck
//------------------------------------------------------------------------------

function createResourceDeck(sourceId: string, name: string): ResourceDeck {
  const deck: ResourceDeck = {
    card_mode: "scroll",
    entries: [],
    id: createUuid(),
    kind_filter: {},
    name,
    show_image: true,
    view: "cards",
    zoom: 1.3,
  };

  resourceDecksBySourceStore.set((previous) => ({
    ...previous,
    [sourceId]: [...(previous[sourceId] ?? []), deck],
  }));

  return deck;
}

//------------------------------------------------------------------------------
// Delete Resource Deck
//------------------------------------------------------------------------------

function deleteResourceDeck(sourceId: string, deckId: string): void {
  resourceDecksBySourceStore.set((previous) => ({
    ...previous,
    [sourceId]: (previous[sourceId] ?? []).filter(({ id }) => id !== deckId),
  }));
}

//------------------------------------------------------------------------------
// Delete Source Resource Decks
//------------------------------------------------------------------------------

function deleteSourceResourceDecks(sourceId: string): void {
  resourceDecksBySourceStore.set((previous) => {
    const next = { ...previous };
    delete next[sourceId];
    return next;
  });
}

//------------------------------------------------------------------------------
// Mark Source Resource Decks Orphaned
//------------------------------------------------------------------------------

function markSourceResourceDecksOrphaned(source: Pick<Source, "code" | "id" | "name">): void {
  resourceDecksBySourceStore.set((previous) => ({
    ...previous,
    [source.id]: (previous[source.id] ?? []).map((deck) => ({
      ...deck,
      source: { code: source.code, name: source.name },
    })),
  }));
}

//------------------------------------------------------------------------------
// Add Resource To Deck
//------------------------------------------------------------------------------

function addResourceToDeck(sourceId: string, deckId: string, entry: ResourceDeckEntry): void {
  updateResourceDeck(sourceId, deckId, (deck) => {
    if (deck.entries.some((item) => item.id === entry.id && item.kind === entry.kind)) return deck;
    return { ...deck, entries: [...deck.entries, entry] };
  });
}

//------------------------------------------------------------------------------
// Remove Resource From Deck
//------------------------------------------------------------------------------

function removeResourceFromDeck(sourceId: string, deckId: string, entry: ResourceDeckEntry): void {
  updateResourceDeck(sourceId, deckId, (deck) => ({
    ...deck,
    entries: deck.entries.filter((item) => item.id !== entry.id || item.kind !== entry.kind),
  }));
}

//------------------------------------------------------------------------------
// Update Resource Deck
//------------------------------------------------------------------------------

function updateResourceDeck(
  sourceId: string,
  deckId: string,
  update: (deck: ResourceDeck) => ResourceDeck,
): void {
  resourceDecksBySourceStore.set((previous) => ({
    ...previous,
    [sourceId]: (previous[sourceId] ?? []).map((deck) =>
      deck.id === deckId ? update(deck) : deck,
    ),
  }));
}

//------------------------------------------------------------------------------
// Rename Resource Deck
//------------------------------------------------------------------------------

function renameResourceDeck(sourceId: string, deckId: string, name: string): void {
  updateResourceDeck(sourceId, deckId, (deck) => ({ ...deck, name }));
}

//------------------------------------------------------------------------------
// Set Resource Deck Kind Filter
//------------------------------------------------------------------------------

function setResourceDeckKindFilter(
  sourceId: string,
  deckId: string,
  kind: ResourceKind,
  include: boolean | undefined,
): void {
  updateResourceDeck(sourceId, deckId, (deck) => {
    const kindFilter = { ...deck.kind_filter };
    if (include === undefined) delete kindFilter[kind];
    else kindFilter[kind] = include;
    return { ...deck, kind_filter: kindFilter };
  });
}

//------------------------------------------------------------------------------
// Set Resource Deck View
//------------------------------------------------------------------------------

function setResourceDeckView(sourceId: string, deckId: string, view: ResourceDeck["view"]): void {
  updateResourceDeck(sourceId, deckId, (deck) => ({ ...deck, view }));
}

//------------------------------------------------------------------------------
// Set Resource Deck Zoom
//------------------------------------------------------------------------------

function setResourceDeckZoom(sourceId: string, deckId: string, zoom: number): void {
  updateResourceDeck(sourceId, deckId, (deck) => ({ ...deck, zoom }));
}

//------------------------------------------------------------------------------
// Set Resource Deck Card Mode
//------------------------------------------------------------------------------

function setResourceDeckCardMode(
  sourceId: string,
  deckId: string,
  cardMode: ResourceDeck["card_mode"],
): void {
  updateResourceDeck(sourceId, deckId, (deck) => ({ ...deck, card_mode: cardMode }));
}

//------------------------------------------------------------------------------
// Set Resource Deck Show Image
//------------------------------------------------------------------------------

function setResourceDeckShowImage(sourceId: string, deckId: string, showImage: boolean): void {
  updateResourceDeck(sourceId, deckId, (deck) => ({ ...deck, show_image: showImage }));
}

//------------------------------------------------------------------------------
// Resource Deck Store
//------------------------------------------------------------------------------

export const resourceDeckStore = {
  addResourceToDeck,
  createResourceDeck,
  deleteResourceDeck,
  deleteSourceResourceDecks,
  getResourceDecks,
  markSourceResourceDecksOrphaned,
  removeResourceFromDeck,
  renameResourceDeck,
  setResourceDeckCardMode,
  setResourceDeckKindFilter,
  setResourceDeckShowImage,
  setResourceDeckView,
  setResourceDeckZoom,
  useAllResourceDecks,
  useResourceDecks,
};
