import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { useActiveSourceReferenceResources } from "~/models/catalogue/catalogue";
import type {
  CustomContribution,
  ProficiencyContribution,
} from "~/models/character-sheets/character-sheet";
import { resourceTargets } from "~/models/character-sheets/choices/references";
import { useArmorTypeOptions } from "~/models/types/armor-type";
import { useWeaponTypeOptions } from "~/models/types/weapon-type";
import type { EditableStatistic } from "./statistic-value";

//------------------------------------------------------------------------------
// Proficiency Category
//------------------------------------------------------------------------------

type Category = Extract<EditableStatistic, ProficiencyContribution["target"]>;

//------------------------------------------------------------------------------
// Proficiency Category Guard
//------------------------------------------------------------------------------

export function isProficiencyCategory(target: EditableStatistic): target is Category {
  return target.startsWith("proficiencies.");
}

//------------------------------------------------------------------------------
// Proficiency Entry Guard
//------------------------------------------------------------------------------

export function isProficiencyEntry(
  entry: CustomContribution,
): entry is CustomContribution & ProficiencyContribution {
  return entry.target.startsWith("proficiencies.");
}

//------------------------------------------------------------------------------
// Category Target
//------------------------------------------------------------------------------

export function proficiencyTargets(target: Category): ProficiencyContribution["target"][] {
  if (target === "proficiencies.armor_ids")
    return ["proficiencies.armor_types", target, "proficiencies.armor_text"];
  if (target === "proficiencies.weapon_ids")
    return ["proficiencies.weapon_types", target, "proficiencies.weapon_text"];
  return [target];
}

//------------------------------------------------------------------------------
// Proficiency Options
//------------------------------------------------------------------------------

export function useProficiencyOptions(target: EditableStatistic) {
  const { lang, t } = useI18nLangContext(labels);
  const resources = useActiveSourceReferenceResources();
  const armor = useArmorTypeOptions();
  const weapon = useWeaponTypeOptions();
  if (!isProficiencyCategory(target)) return null;
  const types = proficiencyTargets(target).map((value) => ({
    label: t(value.endsWith("_types") ? "category" : value.endsWith("_text") ? "text" : "specific"),
    value,
  }));
  const options: { label: string; value: string }[] = [];
  const kind = resourceTargets[target];
  for (const resource of resources) {
    if (resource.kind !== kind || resource.is_abstract) continue;
    options.push({
      label: resource.name[lang] || t("unnamed"),

      value: resource.id,
    });
  }
  options.sort((a, b) => a.label.localeCompare(b.label, lang));
  return { armor, options, title: t(kind), types, weapon };
}

//------------------------------------------------------------------------------
// Labels
//------------------------------------------------------------------------------

const labels = {
  armor: { en: "Armor", it: "Armature" },
  category: { en: "Category", it: "Categoria" },
  language: { en: "Languages", it: "Lingue" },
  specific: { en: "Specific", it: "Specifica" },
  text: { en: "Text", it: "Testuale" },
  tool: { en: "Tools", it: "Strumenti" },
  unnamed: { en: "<Unnamed>", it: "<Senza Nome>" },
  weapon: { en: "Weapons", it: "Armi" },
};
