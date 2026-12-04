//------------------------------------------------------------------------------
// Raw Record
//------------------------------------------------------------------------------

type RawRecord = Record<string, unknown>;

//------------------------------------------------------------------------------
// Migrate Source Bundle Version 15
//------------------------------------------------------------------------------

export function migrateSourceBundleVersion15(bundle: RawRecord): RawRecord {
  const resources = isRecord(bundle["resources"]) ? bundle["resources"] : {};
  const deities: unknown[] = Array.isArray(resources["deities"]) ? resources["deities"] : [];

  return {
    ...bundle,
    bundle_version: 16,
    resources: {
      ...resources,
      deities: deities.map((deity) => {
        if (!isRecord(deity)) return deity;
        const { domain: _domain, ...rest } = deity;
        return { ...rest, domain_id: null };
      }),
      deity_domains: [],
    },
  };
}

//------------------------------------------------------------------------------
// Is Record
//------------------------------------------------------------------------------

function isRecord(value: unknown): value is RawRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
