//------------------------------------------------------------------------------
// Resource Counters
//------------------------------------------------------------------------------

export function migrateSourceBundleVersion24(bundle: Record<string, unknown>) {
  const resources = { ...(bundle["resources"] as Record<string, unknown>) };
  for (const kind of ["species", "feats", "items", "armors", "weapons", "tools"]) {
    const rows = resources[kind];
    if (!Array.isArray(rows)) continue;
    resources[kind] = rows.map((row) => {
      if (!Array.isArray(row.benefits) || !row.benefits.some((b: { uses?: unknown }) => b.uses))
        return row;
      const counters: Record<string, unknown>[] = [];
      const keys = new Set<string>();
      const benefits = row.benefits.map(({ uses, ...benefit }: Record<string, unknown>) => {
        if (!uses || typeof uses !== "object") return benefit;
        const name = benefit["name"] as Record<string, string> | undefined;
        const label = name?.["en"] || name?.["it"] || "";
        const base =
          label
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "_")
            .replace(/^[_0-9]+|_+$/g, "") || "counter";
        let key = base;
        for (let i = 2; keys.has(key); i++) key = `${base}_${i}`;
        keys.add(key);
        // Keep spent uses and initial rolls keyed by the original ID.
        counters.push({ id: benefit["id"], key, name, ...uses });
        return { ...benefit, counter_ids: [benefit["id"]] };
      });
      return { ...row, benefits, counters };
    });
  }
  return { ...bundle, bundle_version: 25, resources };
}
