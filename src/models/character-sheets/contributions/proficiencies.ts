import type { I18nString } from "~/i18n/i18n-string";
import { conditionalGroups, type RegisterTarget } from "./conditions";
import type { ActiveSourceCatalogue } from "../../catalogue/catalogue";
import type { ProficiencyContribution } from "../character-sheet";
import type { ContributionOrigin } from "../contribution";
import type { FormulaValue } from "../formula";

//------------------------------------------------------------------------------
// Register Proficiency Dependencies
//------------------------------------------------------------------------------

export function registerProficiencies(
  entries: SourcedProficiency[],
  values: Record<string, FormulaValue>,
  register: RegisterTarget,
  catalogue?: ActiveSourceCatalogue,
) {
  const { contributions, group: registerGroup } = conditionalGroups(entries, values, register);

  function group<K extends SourcedProficiency["target"], R>(
    target: K,
    compute: (active: Extract<SourcedProficiency, { target: K }>[]) => R[],
  ) {
    const result: R[] = [];
    registerGroup(target, (evaluated) => {
      const active = evaluated
        .filter((entry) => entry.status === "applied")
        .filter((entry): entry is Extract<typeof entry, { target: K }> => entry.target === target);
      result.push(...compute(active));
    });
    return result;
  }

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

  return {
    armor_text: group("proficiencies.armor_text", collectText),
    armor_types: group("proficiencies.armor_types", (items) => collect(items)),
    armors: group("proficiencies.armor_ids", (items) =>
      collect(items).map((entry) => ({
        ...entry,
        resource: catalogue?.armor.get(entry.value),
      })),
    ),
    contributions,
    languages: group("proficiencies.language_ids", (items) =>
      collect(items).map((entry) => ({
        ...entry,
        resource: catalogue?.language.get(entry.value),
      })),
    ),
    tools: group("proficiencies.tool_ids", (items) =>
      collect(items).map((entry) => ({
        ...entry,
        resource: catalogue?.tool.get(entry.value),
      })),
    ),
    weapon_text: group("proficiencies.weapon_text", collectText),
    weapon_types: group("proficiencies.weapon_types", (items) => collect(items)),
    weapons: group("proficiencies.weapon_ids", (items) =>
      collect(items).map((entry) => ({
        ...entry,
        resource: catalogue?.weapon.get(entry.value),
      })),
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
