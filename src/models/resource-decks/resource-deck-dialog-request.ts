import { createStore } from "~/store/store";
import type { ResourceDeckEntry } from "./resource-deck-store";

//------------------------------------------------------------------------------
// Resource Deck Add Resource
//------------------------------------------------------------------------------

export type ResourceDeckAddResource = ResourceDeckEntry & {
  name: string;
};

//------------------------------------------------------------------------------
// Resource Deck Dialog Request
//------------------------------------------------------------------------------

export type ResourceDeckDialogRequest =
  | {
      source_id: string;
      type: "create";
    }
  | {
      resources: ResourceDeckAddResource[];
      source_id: string;
      type: "add";
    };

//------------------------------------------------------------------------------
// Resource Deck Dialog Request Store
//------------------------------------------------------------------------------

const resourceDeckDialogRequestStore = createStore<ResourceDeckDialogRequest | null>(
  "resource_deck_dialog_request",
  {
    initCache: () => null,
    onCacheUpdate: () => {},
  },
);

//------------------------------------------------------------------------------
// Close Resource Deck Dialog
//------------------------------------------------------------------------------

export function closeResourceDeckDialog() {
  resourceDeckDialogRequestStore.set(null);
}

//------------------------------------------------------------------------------
// Open Resource Deck Add Dialog
//------------------------------------------------------------------------------

export function openResourceDeckAddDialog(sourceId: string, resources: ResourceDeckAddResource[]) {
  resourceDeckDialogRequestStore.set({ resources, source_id: sourceId, type: "add" });
}

//------------------------------------------------------------------------------
// Open Resource Deck Create Dialog
//------------------------------------------------------------------------------

export function openResourceDeckCreateDialog(sourceId: string) {
  resourceDeckDialogRequestStore.set({ source_id: sourceId, type: "create" });
}

//------------------------------------------------------------------------------
// Use Resource Deck Dialog Request
//------------------------------------------------------------------------------

export function useResourceDeckDialogRequest() {
  return resourceDeckDialogRequestStore.useValue();
}
