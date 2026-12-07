//------------------------------------------------------------------------------
// Raw Record
//------------------------------------------------------------------------------

type RawRecord = Record<string, unknown>;

//------------------------------------------------------------------------------
// Migrate Source Bundle Version 16
//------------------------------------------------------------------------------

export function migrateSourceBundleVersion16(bundle: RawRecord): RawRecord {
  const resources = isRecord(bundle["resources"]) ? bundle["resources"] : {};
  const creatures = Array.isArray(resources["creatures"]) ? resources["creatures"] : [];

  return {
    ...bundle,
    bundle_version: 17,
    resources: {
      ...resources,
      creatures: creatures.map((creature: unknown) =>
        isRecord(creature) ? migrateCreatureLanguages(creature) : creature,
      ),
    },
  };
}

//------------------------------------------------------------------------------
// Migrate Creature Languages
//------------------------------------------------------------------------------

function migrateCreatureLanguages({
  language_additional_count,
  language_entries,
  language_scope,
  ...creature
}: RawRecord): RawRecord {
  if (language_scope === "all" || language_scope === "none") {
    return { ...creature, languages: { scope: language_scope } };
  }

  const speaks = new Set<string>();
  const understandsOnly = new Set<string>();
  const entries: unknown[] = Array.isArray(language_entries) ? language_entries : [];
  for (const entry of entries) {
    if (!isRecord(entry) || typeof entry["language_id"] !== "string") continue;
    if (entry["mode"] === "speaks") speaks.add(entry["language_id"]);
    if (entry["mode"] === "understands") understandsOnly.add(entry["language_id"]);
  }

  return {
    ...creature,
    languages: {
      scope: "specific",
      speaks: {
        additional_count:
          typeof language_additional_count === "number" &&
          Number.isFinite(language_additional_count)
            ? Math.max(0, Math.trunc(language_additional_count))
            : 0,
        language_ids: [...speaks],
      },
      understands_only: {
        additional_count: 0,
        language_ids: [...understandsOnly].filter((id) => !speaks.has(id)),
      },
    },
  };
}

//------------------------------------------------------------------------------
// Is Record
//------------------------------------------------------------------------------

function isRecord(value: unknown): value is RawRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
