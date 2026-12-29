import type { I18nString } from "~/i18n/i18n-string";
import { evaluateConditions } from "./conditions";
import type { ActiveSourceCatalogue } from "../../catalogue/catalogue";
import type { ProficiencyContribution } from "../character-sheet";
import type { ContributionOrigin } from "../contribution";
import type { FormulaValue } from "../formula";
//------------------------------------------------------------------------------
// Compute Proficiencies
//------------------------------------------------------------------------------

export function computeProficiencies(
  entries: SourcedProficiency[],
  values: Record<string, FormulaValue>,
  catalogue?: ActiveSourceCatalogue,
) {
  const contributions = evaluateConditions(entries, values);

  function collect<T extends string>(
    items: { operation: "grant" | "revoke"; origin: ContributionOrigin; value: T }[],
  ) {
    const active = new Map<T, ContributionOrigin[]>();
    for (const { operation, origin, value } of items) {
      if (operation === "revoke") active.delete(value);
      else active.set(value, [...(active.get(value) ?? []), origin]);
    }
    return Array.from(active, ([value, origins]) => ({ origins, value }));
  }

  const applied = contributions.filter((entry) => entry.status === "applied");
  return {
    armor_text: collectText(applied.filter((e) => e.target === "proficiencies.armor_text")),
    armor_types: collect(applied.filter((entry) => entry.target === "proficiencies.armor_types")),
    armors: collect(applied.filter((entry) => entry.target === "proficiencies.armor_ids")).map(
      (entry) => ({
        ...entry,
        resource: catalogue?.armor.get(entry.value),
      }),
    ),
    contributions,
    languages: collect(
      applied.filter((entry) => entry.target === "proficiencies.language_ids"),
    ).map((entry) => ({
      ...entry,
      resource: catalogue?.language.get(entry.value),
    })),
    tools: collect(applied.filter((entry) => entry.target === "proficiencies.tool_ids")).map(
      (entry) => ({
        ...entry,
        resource: catalogue?.tool.get(entry.value),
      }),
    ),
    weapon_text: collectText(applied.filter((e) => e.target === "proficiencies.weapon_text")),
    weapon_types: collect(applied.filter((entry) => entry.target === "proficiencies.weapon_types")),
    weapons: collect(applied.filter((entry) => entry.target === "proficiencies.weapon_ids")).map(
      (entry) => ({
        ...entry,
        resource: catalogue?.weapon.get(entry.value),
      }),
    ),
  };
}

//------------------------------------------------------------------------------
// Sourced Proficiency
//------------------------------------------------------------------------------

type SourcedProficiency = ProficiencyContribution & { origin: ContributionOrigin };

//------------------------------------------------------------------------------
// Collect Text Proficiencies
//------------------------------------------------------------------------------

function collectText(
  entries: { operation: "grant" | "revoke"; origin: ContributionOrigin; value: I18nString }[],
) {
  const active: { origins: ContributionOrigin[]; value: I18nString }[] = [];
  for (const { operation, origin, value } of entries) {
    const index = active.findIndex((item) =>
      Object.entries(value).some(
        ([lang, text]) => text?.trim() && text.trim() === item.value[lang]?.trim(),
      ),
    );
    if (operation === "revoke") {
      if (index >= 0) active.splice(index, 1);
    } else if (index < 0) active.push({ origins: [origin], value });
    else active[index]!.origins.push(origin);
  }
  return active;
}

//------------------------------------------------------------------------------
// Proficiency Text Label
//------------------------------------------------------------------------------

export function proficiencyText(value: I18nString, lang: string) {
  return (
    value[lang]?.trim() ||
    Object.values(value)
      .find((v) => v?.trim())
      ?.trim() ||
    ""
  );
}
