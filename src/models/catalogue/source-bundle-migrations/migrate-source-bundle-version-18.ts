//------------------------------------------------------------------------------
// Raw Record
//------------------------------------------------------------------------------

type RawRecord = Record<string, unknown>;

//------------------------------------------------------------------------------
// Migrate Source Bundle Version 18
//------------------------------------------------------------------------------

export function migrateSourceBundleVersion18(bundle: RawRecord): RawRecord {
  const resources = bundle["resources"];
  if (!isRecord(resources) || !Array.isArray(resources["creature_conditions"])) {
    return { ...bundle, bundle_version: 19 };
  }

  return {
    ...bundle,
    bundle_version: 19,
    resources: {
      ...resources,
      creature_conditions: resources["creature_conditions"].map((condition) =>
        isRecord(condition) ? { ...condition, max_level: 1 } : condition,
      ),
    },
  };
}

//------------------------------------------------------------------------------
// Is Record
//------------------------------------------------------------------------------

function isRecord(value: unknown): value is RawRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
