import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { BenefitContribution } from "~/models/character-sheets/benefit";
import { choiceReferences } from "~/models/character-sheets/choices/references";
import type { Choice } from "~/models/character-sheets/choices/schema";
import { isSpeedExemption } from "~/models/character-sheets/contributions/speed";
import { contributionTargets } from "~/models/character-sheets/contributions/targets";
import {
  attackSelectorTargetSchema,
  statistics,
} from "~/models/character-sheets/statistics/definitions";
import { useCreatureAbilityOptions } from "~/models/types/creature-ability";
import { useCreatureSkillOptions } from "~/models/types/creature-skill";
import { useEquipmentAreaOptions } from "~/models/types/equipment-area";

//------------------------------------------------------------------------------
// Contribution Target
//------------------------------------------------------------------------------

type Target = BenefitContribution["target"];

//------------------------------------------------------------------------------
// Contribution Target Paths
//------------------------------------------------------------------------------

const paths = {
  "age": ["personal", "age"],
  "alignment": ["personal", "alignment"],
  "attunement.maximum": ["attunement", "maximum"],
  "armor_class": ["armor_class", "score"],
  "carrying_capacity.maximum": ["carrying_capacity", "carry_limit"],
  "carrying_capacity.drag_lift_push": ["carrying_capacity", "drag_lift_push"],
  "carrying_capacity.size": ["carrying_capacity", "size"],
  "condition_defenses": ["defenses", "condition"],
  "currencies": ["inventory", "currency"],
  "damage_defenses": ["defenses", "damage"],
  "height_cm": ["personal", "height_cm"],
  "hit_points.maximum": ["hit_points", "maximum"],
  "initiative": ["initiative", "score"],
  "feats": ["feat", "grant"],
  "proficiencies.armor_ids": ["proficiencies", "armor_specific"],
  "proficiencies.armor_types": ["proficiencies", "armor_category"],
  "proficiencies.language_ids": ["proficiencies", "language"],
  "proficiencies.tool_ids": ["proficiencies", "tool_specific"],
  "proficiencies.weapon_ids": ["proficiencies", "weapon_specific"],
  "proficiencies.weapon_filter": ["proficiencies", "weapon_filter"],
  "proficiencies.weapon_types": ["proficiencies", "weapon_category"],
  "proficiency_bonus": ["proficiency_bonus", "score"],
  "size": ["personal", "size"],
  "spells": ["spell", "grant"],
  "weight_g": ["personal", "weight_g"],
} satisfies Record<
  Exclude<
    Target,
    `${"abilities" | "attacks" | "skills" | "speed" | "senses" | "equipment_capacity"}.${string}`
  >,
  [string, string]
>;

//------------------------------------------------------------------------------
// Contribution Target Path
//------------------------------------------------------------------------------

function pathFor(target: Target): [string, string, string?] {
  if (Object.hasOwn(paths, target)) return paths[target as keyof typeof paths];
  const [group, item, field] = target.split(".");
  if (field === "save" || field === "save_proficiency")
    return ["saving_throw", item!, field === "save" ? "modifier" : "proficiency"];
  return [group!, item!, field];
}

//------------------------------------------------------------------------------
// Contribution Targets
//------------------------------------------------------------------------------

export function useContributionTargets(choices: Choice[], current: Target) {
  const { lang, t } = useI18nLangContext(i18nContext);
  const abilities = useCreatureAbilityOptions();
  const skills = useCreatureSkillOptions();
  const names = new Map<string, string>(
    [...abilities, ...skills, ...useEquipmentAreaOptions()].map(({ label, value }) => [
      value,
      label,
    ]),
  );
  const targets = new Set<Target>(contributionTargets);
  targets.add(current);
  for (const target of attackSelectorTargetSchema.options) targets.add(target);
  for (const ref of ["all", ...choiceReferences(choices, "enum", "ability")]) {
    for (const prop of ["score", "maximum", "modifier", "save", "save_proficiency"] as const)
      targets.add(`abilities.${ref}.${prop}`);
  }
  for (const ref of ["all", ...choiceReferences(choices, "enum", "skill")]) {
    for (const prop of ["modifier", "passive", "proficiency"] as const)
      targets.add(`skills.${ref}.${prop}`);
  }
  return groupContributionTargets(
    lang,
    (key) => (key.startsWith("#") ? key : (names.get(key) ?? t(key))),
    targets,
  );
}

//------------------------------------------------------------------------------
// Group and Sort Contribution Targets
//------------------------------------------------------------------------------

export function groupContributionTargets(
  lang: string,
  t: (key: string) => string,
  targets: Iterable<Target> = contributionTargets,
) {
  const compare = (a: { label: string }, b: { label: string }) =>
    a.label.localeCompare(b.label, lang);
  type Option = { label: string; value: Target };
  type Item = Option & { fields: Option[] };
  const groups = new Map<string, Map<string, Item>>();
  for (const value of targets) {
    const [group, key, property] = pathFor(value);
    const items = groups.get(group) ?? new Map<string, Item>();
    groups.set(group, items);
    const label = t(
      key === "all" && (group === "saving_throw" || group === "attacks") ? "all_saves" : key,
    );
    const item = items.get(key) ?? { fields: [], label, value };
    item.fields.push({ label: property ? t(property) : label, value });
    items.set(key, item);
  }
  return Array.from(groups, ([group, entries]) => {
    const items = [...entries.values()].sort(
      (a, b) =>
        Number(b.value.includes(".all.")) - Number(a.value.includes(".all.")) ||
        Number(b.value.includes(".all_physical.")) - Number(a.value.includes(".all_physical.")) ||
        Number(isSpeedExemption(a.value)) - Number(isSpeedExemption(b.value)) ||
        compare(a, b),
    );
    for (const item of items) {
      item.fields.sort(compare);
      item.value = item.fields[0]!.value;
    }
    return { items, label: t(group), value: items[0]!.value };
  }).sort(compare);
}
//------------------------------------------------------------------------------
// Formula Variables
//------------------------------------------------------------------------------

export function formulaVariables() {
  return Object.entries(statistics).map(([target, { variable }]) => ({ target, variable }));
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  abilities: { en: "Ability", it: "Caratteristica" },
  attack_bonus: { en: "Attack Bonus", it: "Bonus di Attacco" },
  attacks: { en: "Attack", it: "Attacco" },
  melee_weapon: { en: "Melee Weapon", it: "Arma da Mischia" },
  ranged_weapon: { en: "Ranged Weapon", it: "Arma a Distanza" },
  save_dc: { en: "Save DC", it: "CD del Tiro Salvezza" },
  thrown_weapon: { en: "Thrown Weapon", it: "Arma da Lancio" },
  unarmed: { en: "Unarmed Strike", it: "Senz'Armi" },
  all: { en: "All", it: "Tutte" },
  all_physical: { en: "All physical attacks", it: "Tutti gli attacchi fisici" },
  all_saves: { en: "All", it: "Tutti" },
  age: { en: "Age (years)", it: "Età (anni)" },
  alignment: { en: "Alignment", it: "Allineamento" },
  armor_category: { en: "Armor (Category)", it: "Armatura (Categoria)" },
  armor_class: { en: "Armor Class", it: "Classe Armatura" },
  armor_specific: { en: "Armor (Specific)", it: "Armatura (Specifica)" },
  blindsight: { en: "Blindsight", it: "Vista Cieca" },
  burrow: { en: "Burrow", it: "Scavo" },
  attunement: { en: "Attunement", it: "Sintonia" },
  carry_limit: { en: "Maximum load", it: "Carico massimo" },
  drag_lift_push: { en: "Drag, lift, push", it: "Trascinare, sollevare, spingere" },
  carrying_capacity: { en: "Carrying Capacity", it: "Capacità di Trasporto" },
  climb: { en: "Climb", it: "Scalata" },
  condition: { en: "Condition", it: "Condizione" },
  equipment_capacity: { en: "Equipment capacity", it: "Capacità di equipaggiamento" },
  currency: { en: "Currency", it: "Moneta" },
  inventory: { en: "Inventory", it: "Inventario" },
  damage: { en: "Damage", it: "Danno" },
  darkvision: { en: "Darkvision", it: "Scurovisione" },
  defenses: { en: "Defense", it: "Difesa" },
  fly: { en: "Fly", it: "Volo" },
  grant: { en: "Grant", it: "Conferisci" },
  height_cm: { en: "Height (cm)", it: "Altezza (cm)" },
  hit_points: { en: "Hit Points", it: "Punti Ferita" },
  initiative: { en: "Initiative", it: "Iniziativa" },
  feat: { en: "Feat", it: "Talento" },
  language: { en: "Language", it: "Lingua" },
  maximum: { en: "Maximum", it: "Punteggio Massimo" },
  modifier: { en: "Modifier", it: "Modificatore" },
  passive: { en: "Passive", it: "Passiva" },
  personal: { en: "Personal Details", it: "Dati Anagrafici" },
  proficiency: { en: "Proficiency", it: "Competenza" },
  proficiency_bonus: { en: "Proficiency Bonus", it: "Bonus di Competenza" },
  proficiencies: { en: "Proficiency", it: "Competenza" },
  saving_throw: { en: "Saving Throw", it: "Tiro Salvezza" },
  score: { en: "Score", it: "Punteggio" },
  senses: { en: "Senses", it: "Sensi" },
  size: { en: "Size", it: "Taglia" },
  skills: { en: "Skill", it: "Abilità" },
  ignore_armor_penalty: { en: "Ignore Armor Penalty", it: "Ignora Penalità da Armatura" },
  ignore_encumbrance_penalty: {
    en: "Ignore Encumbrance Penalty",
    it: "Ignora Penalità da Sovraccarico",
  },
  speed: { en: "Speed", it: "Velocità" },
  spell: { en: "Spell", it: "Incantesimo" },
  swim: { en: "Swim", it: "Nuoto" },
  tool_specific: { en: "Tool (Specific)", it: "Strumento (Specifico)" },
  tremorsense: { en: "Tremorsense", it: "Percezione Tellurica" },
  truesight: { en: "Truesight", it: "Vista Pura" },
  walk: { en: "Walk", it: "Camminata" },
  weapon_category: { en: "Weapon (Category)", it: "Arma (Categoria)" },
  weapon_filter: { en: "Weapon (Filter)", it: "Arma (Filtro)" },
  weapon_specific: { en: "Weapon (Specific)", it: "Arma (Specifica)" },
  weight_g: { en: "Weight (g)", it: "Peso (g)" },
};
