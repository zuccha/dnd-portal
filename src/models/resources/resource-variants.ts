import type { Resource } from "./resource";

//------------------------------------------------------------------------------
// Resource Variant Index
//------------------------------------------------------------------------------

export type VariantIndex = Partial<Record<string, string[]>>;

//------------------------------------------------------------------------------
// Index Direct Variants
//------------------------------------------------------------------------------

export function indexVariants(resources: Iterable<Resource>) {
  const variants: VariantIndex = {};
  const parents = new Map<string, string>();
  for (const { id, parent_id } of resources) {
    if (parent_id) parents.set(id, parent_id);
  }
  // Independent bundles may form a cycle only after overrides are resolved.
  for (const id of cyclicVariants(parents)) parents.delete(id);
  for (const [id, parent] of parents) (variants[parent] ??= []).push(id);
  return variants;
}

//------------------------------------------------------------------------------
// Find Cyclic Variants
//------------------------------------------------------------------------------

function* cyclicVariants(parents: Map<string, string>) {
  const checked = new Set<string>();
  for (const start of parents.keys()) {
    if (checked.has(start)) continue;
    const path = new Set<string>();
    let id: string | undefined = start;
    while (id && !checked.has(id)) {
      if (path.has(id)) {
        const chain = [...path];
        yield* chain.slice(chain.indexOf(id));
        break;
      }
      path.add(id);
      id = parents.get(id);
    }
    for (const item of path) checked.add(item);
  }
}

//------------------------------------------------------------------------------
// Exclude Self and Descendants from Parent Options
//------------------------------------------------------------------------------

export function excludedParents(id: string, variants: VariantIndex) {
  const excluded = new Set([id]);
  for (const parent of excluded) {
    for (const child of variants[parent] ?? []) excluded.add(child);
  }
  return excluded;
}

//------------------------------------------------------------------------------
// Validate Local Parent Chains (external parents may belong to a dependency)
//------------------------------------------------------------------------------

export function validVariantParents(resources: Resource[]) {
  const parents = new Map<string, string>();
  const kinds = new Map<string, Resource["kind"]>();
  for (const { id, kind, parent_id } of resources) {
    kinds.set(id, kind);
    if (parent_id) parents.set(id, parent_id);
  }
  for (const [id, parent] of parents) {
    if (kinds.has(parent) && kinds.get(parent) !== kinds.get(id)) return false;
  }
  return cyclicVariants(parents).next().done === true;
}
