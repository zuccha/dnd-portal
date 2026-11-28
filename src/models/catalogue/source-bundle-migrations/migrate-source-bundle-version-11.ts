//------------------------------------------------------------------------------
// Raw Record
//------------------------------------------------------------------------------

type RawRecord = Record<string, unknown>;

//------------------------------------------------------------------------------
// Is Record
//------------------------------------------------------------------------------

function isRecord(value: unknown): value is RawRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

//------------------------------------------------------------------------------
// Migrate Source Bundle Version 11
//------------------------------------------------------------------------------

export function migrateSourceBundleVersion11(bundle: RawRecord): RawRecord {
  const source = bundle["source"];
  if (isRecord(source) && source["type"] === "module") source["type"] = "supplement";

  return { ...bundle, bundle_version: 12 };
}
