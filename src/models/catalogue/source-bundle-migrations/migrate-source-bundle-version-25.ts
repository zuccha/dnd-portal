//------------------------------------------------------------------------------
// Structured Class Proficiencies
//------------------------------------------------------------------------------

export function migrateSourceBundleVersion25(bundle: Record<string, unknown>) {
  const resources = { ...(bundle["resources"] as Record<string, unknown>) };
  const classes = resources["character_classes"];
  if (Array.isArray(classes)) {
    resources["character_classes"] = classes.map(
      ({ armor_proficiencies_extra: armor, weapon_proficiencies_extra: weapon, ...row }) => {
        const filter = weaponFilter(weapon);
        const description = { ...row.description };
        // Preserve custom proficiency wording when its meaning cannot be inferred.
        for (const extra of [armor, filter ? undefined : weapon]) {
          for (const [lang, text] of Object.entries(extra ?? {})) {
            if (typeof text === "string" && text.trim())
              description[lang] = [description[lang], text].filter(Boolean).join("\n");
          }
        }
        return {
          ...row,
          armor_proficiency_ids: [],
          description,
          weapon_proficiency_filters: filter ? [filter] : [],
          weapon_proficiency_ids: [],
        };
      },
    );
  }
  for (const kind of ["species", "feats", "items", "armors", "weapons", "tools"]) {
    const rows = resources[kind];
    if (!Array.isArray(rows)) continue;
    resources[kind] = rows.map((row) =>
      Array.isArray(row.benefits) ? { ...row, benefits: row.benefits.map(migrateBenefit) } : row,
    );
  }
  return { ...bundle, bundle_version: 26, resources };
}

//------------------------------------------------------------------------------
// Text Proficiency Contributions
//------------------------------------------------------------------------------

function migrateBenefit(benefit: Record<string, unknown>) {
  const entries = benefit["contributions"];
  if (!Array.isArray(entries)) return benefit;
  const description = { ...(benefit["description"] as Record<string, string>) };
  const contributions = [];
  for (const entry of entries) {
    if (
      entry.target !== "proficiencies.weapon_text" &&
      entry.target !== "proficiencies.armor_text"
    ) {
      contributions.push(entry);
      continue;
    }
    const filter = entry.target === "proficiencies.weapon_text" && weaponFilter(entry.value);
    if (filter) {
      contributions.push({ ...entry, target: "proficiencies.weapon_filter", value: filter });
      continue;
    }
    for (const [lang, text] of Object.entries(entry.value ?? {})) {
      if (typeof text !== "string" || !text.trim()) continue;
      const sign = entry.operation === "revoke" ? "-" : "+";
      description[lang] = [description[lang], `${sign} ${text}`].filter(Boolean).join("\n");
    }
  }
  return { ...benefit, contributions, description };
}

//------------------------------------------------------------------------------
// Published Weapon Proficiencies
//------------------------------------------------------------------------------

function weaponFilter(text?: Record<string, string>) {
  const it = text?.["it"]?.replace("con la proprietà", "con proprietà");
  if (
    text?.["en"] === "Martial Weapons that have the Finesse or Light property" ||
    it === "Armi da Guerra con proprietà Accurata o Leggera"
  )
    return { category: "martial", properties_any: ["finesse", "light"] };
  if (
    text?.["en"] === "Martial Weapons that have the Light property" ||
    it === "Armi da Guerra con proprietà Leggera"
  )
    return { category: "martial", properties_any: ["light"] };
  return undefined;
}
