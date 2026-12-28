import type { SourceBundle } from "~/models/catalogue/source-bundle";
import { parseSourceBundle } from "~/models/catalogue/source-bundle-migrations/migrate-source-bundle";

//------------------------------------------------------------------------------
// Prepare Source Batch
//------------------------------------------------------------------------------

export async function prepareSourceBatch(files: File[], installed: ReadonlySet<string>) {
  const bundles = new Map<string, SourceBundle>();
  const filenames = new Map<string, string>();
  const duplicates = new Set<string>();
  const invalid: string[] = [];
  for (const file of files) {
    try {
      const bundle = parseSourceBundle(JSON.parse(await file.text()));
      const id = bundle.source.id;
      const previous = filenames.get(id);
      if (previous !== undefined) {
        bundles.delete(id);
        duplicates.add(previous);
        duplicates.add(file.name);
      } else {
        filenames.set(id, file.name);
        bundles.set(id, bundle);
      }
    } catch {
      invalid.push(file.name);
    }
  }

  const ordered: SourceBundle[] = [];
  const visited = new Set<string>();
  const missing = new Map<string, string>();
  const overwrite: string[] = [];

  function visit(bundle: SourceBundle) {
    const { source } = bundle;
    if (visited.has(source.id)) return;
    visited.add(source.id);
    for (const { code, source_id } of [...source.includes, ...source.requires]) {
      const dependency = bundles.get(source_id);
      if (dependency) visit(dependency);
      else if (!installed.has(source_id)) missing.set(source_id, code);
    }
    if (installed.has(source.id)) overwrite.push(source.code);
    ordered.push(bundle);
  }
  for (const bundle of bundles.values()) visit(bundle);

  return {
    bundles: ordered,
    duplicates: [...duplicates],
    invalid,
    missing: [...missing.values()],
    overwrite,
    skipped: files.length - ordered.length,
  };
}

//------------------------------------------------------------------------------
// Source Batch
//------------------------------------------------------------------------------

export type SourceBatch = Awaited<ReturnType<typeof prepareSourceBatch>>;
