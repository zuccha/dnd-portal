//------------------------------------------------------------------------------
// Multiple Benefit Recharge Events
//------------------------------------------------------------------------------

export function migrateSourceBundleVersion23(bundle: Record<string, unknown>) {
  const resources = { ...(bundle["resources"] as Record<string, unknown>) };
  for (const kind of ["species", "feats"]) {
    const rows = resources[kind];
    if (!Array.isArray(rows)) continue;
    resources[kind] = rows.map((row) => {
      if (!Array.isArray(row.benefits)) return row;
      return {
        ...row,
        benefits: row.benefits.map((benefit: Record<string, unknown>) => {
          const uses = benefit["uses"] as Record<string, unknown> | undefined;
          const event = uses?.["recharge"];
          if (typeof event !== "string") return benefit;
          return { ...benefit, uses: { ...uses, recharge: event === "none" ? [] : [{ event }] } };
        }),
      };
    });
  }
  return { ...bundle, bundle_version: 24, resources };
}
