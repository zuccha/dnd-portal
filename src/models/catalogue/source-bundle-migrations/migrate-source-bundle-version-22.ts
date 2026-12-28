//------------------------------------------------------------------------------
// Choice Sources
//------------------------------------------------------------------------------

export function migrateSourceBundleVersion22(bundle: Record<string, unknown>) {
  const resources = { ...(bundle["resources"] as Record<string, unknown>) };
  for (const kind of ["species", "feats"]) {
    const rows = resources[kind];
    if (Array.isArray(rows)) resources[kind] = rows.map(migrateChoices);
  }
  return { ...bundle, bundle_version: 23, resources };
}

//------------------------------------------------------------------------------
// Migrate Choice Definitions
//------------------------------------------------------------------------------

function migrateChoices(row: Record<string, unknown>) {
  if (!Array.isArray(row["choices"])) return row;
  const mixed = new Map<string, string[]>();
  const choices = row["choices"].map((choice) => {
    if (!choice || choice.sources) return choice;
    const { condition, count, description, id, key, name, requires_option, ...source } = choice;
    let sources = [source];
    if (source.type === "mixed") {
      mixed.set(key, [source.enum, source.kind]);
      sources = [
        { enum: source.enum, key: source.enum, type: "enum", values: [] },
        { key: source.kind, kind: source.kind, resource_ids: [], type: "resource" },
      ];
    }
    return { condition, count, description, id, key, name, requires_option, sources };
  });
  if (!mixed.size) return { ...row, choices };
  return {
    ...row,
    benefits: rewriteReferences(row["benefits"], mixed),
    choices: rewriteReferences(choices, mixed),
  };
}

//------------------------------------------------------------------------------
// Migrate Mixed Choice References
//------------------------------------------------------------------------------

function rewriteReferences(value: unknown, mixed: Map<string, string[]>): unknown {
  if (Array.isArray(value)) return value.map((item) => rewriteReferences(item, mixed));
  if (value && typeof value === "object")
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, rewriteReferences(item, mixed)]),
    );
  if (typeof value !== "string") return value;
  return value
    .replace(/#(\w+):(\w+)/g, (ref, key, source) =>
      mixed.get(key)?.includes(source) ? `#${key}/${source}` : ref,
    )
    .replace(/\[\[#(\w+)(?=\||\]\])/g, (ref, key) => (mixed.has(key) ? `${ref}/*` : ref));
}
