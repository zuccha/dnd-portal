//------------------------------------------------------------------------------
// Raw Record
//------------------------------------------------------------------------------

type RawRecord = Record<string, unknown>;

//------------------------------------------------------------------------------
// Migrate Source Bundle Version 17
//------------------------------------------------------------------------------

export function migrateSourceBundleVersion17(bundle: RawRecord): RawRecord {
  const resources = bundle["resources"];
  if (!isRecord(resources)) return { ...bundle, bundle_version: 18 };

  return {
    ...bundle,
    bundle_version: 18,
    resources: Object.fromEntries(
      Object.entries(resources).map(([group, entries]) => [
        group,
        Array.isArray(entries) ? entries.map(migrateResourceImage) : entries,
      ]),
    ),
  };
}

//------------------------------------------------------------------------------
// Migrate Resource Image
//------------------------------------------------------------------------------

function migrateResourceImage(resource: unknown): unknown {
  if (!isRecord(resource)) return resource;

  const { image_url, ...rest } = resource;
  const imageUrl = typeof image_url === "string" ? image_url.trim() : "";
  return { ...rest, image_urls: rest["image_urls"] ?? (imageUrl ? [imageUrl] : []) };
}

//------------------------------------------------------------------------------
// Is Record
//------------------------------------------------------------------------------

function isRecord(value: unknown): value is RawRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
