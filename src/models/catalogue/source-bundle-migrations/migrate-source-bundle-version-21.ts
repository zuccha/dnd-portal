//------------------------------------------------------------------------------
// Separate Choices and Benefits
//------------------------------------------------------------------------------

export function migrateSourceBundleVersion21(bundle: Record<string, unknown>) {
  const resources = { ...(bundle["resources"] as Record<string, unknown>) };
  for (const kind of ["species", "feats"]) {
    const rows = resources[kind];
    if (!Array.isArray(rows)) continue;
    resources[kind] = rows.map((row) => {
      if (!Array.isArray(row.benefits) || !row.benefits.length || row.choices) return row;
      const choices = [],
        benefits = [];
      for (const entry of row.benefits) {
        if (entry.type !== "choice" && entry.type !== "benefit") return row;
        const { requires_option, ...value } = entry.value;
        const group = requires_option ? { group: requires_option } : {};
        if (entry.type === "benefit") {
          benefits.push({ ...value, ...group });
          continue;
        }
        choices.push(entry.value);
        const grouped = row.benefits.some(
          (other: { value: { requires_option?: { choice_id: string } } }) =>
            other.value.requires_option?.choice_id === value.id,
        );
        if (!grouped || entry.contributions?.length)
          benefits.push({
            ...group,
            condition: value.condition,
            contributions: entry.contributions ?? [],
            description: value.description,
            id: value.id,
            name: value.name,
          });
      }
      return { ...row, benefits, choices };
    });
  }
  return { ...bundle, bundle_version: 22, resources };
}
