import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { statistics } from "~/models/character-sheets/computed-character-sheet";
import { useCreatureAbilityOptions } from "~/models/types/creature-ability";
import { useCreatureSkillOptions } from "~/models/types/creature-skill";

//------------------------------------------------------------------------------
// Contribution Targets
//------------------------------------------------------------------------------

export function useContributionTargets() {
  const { t } = useI18nLangContext(i18nContext);
  const abilities = useCreatureAbilityOptions();
  const skills = useCreatureSkillOptions();
  type Field = { label: string; value: string };
  type Item = { fields: Field[]; label: string; value: string };
  const leaf = (label: string, value: string): Item => ({ label, value, fields: [] });
  const fieldItems = (labels: Field[], prefix: string, fields: Field[]): Item[] =>
    labels.map(({ label, value }) => ({
      label,
      value: `${prefix}.${value}`,
      fields: fields.map((field) => ({
        label: field.label,
        value: `${prefix}.${value}.${field.value}`,
      })),
    }));
  const category = (key: string, items: ReturnType<typeof leaf>[]) => ({
    label: t(key),
    items,
  });
  const skillFields = [
    { label: t("proficiency"), value: "proficiency" },
    { label: t("modifier"), value: "modifier" },
    { label: t("passive"), value: "passive" },
  ];
  const abilityFields = [
    { label: t("modifier"), value: "modifier" },
    { label: t("score"), value: "score" },
    { label: t("maximum"), value: "maximum" },
  ];
  const saveFields = [
    { label: t("proficiency"), value: "save_proficiency" },
    { label: t("modifier"), value: "save" },
  ];
  const categories = [
    category("personal", [
      leaf(t("height_cm"), "height_cm"),
      leaf(t("alignment"), "alignment"),
      leaf(t("age"), "age"),
      leaf(t("weight_g"), "weight_g"),
      leaf(t("size"), "size"),
    ]),
    category("skills", fieldItems(skills, "skills", skillFields)),
    category("proficiency_bonus", [leaf(t("score"), "proficiency_bonus")]),
    category("abilities", fieldItems(abilities, "abilities", abilityFields)),
    category("armor_class", [leaf(t("score"), "armor_class")]),
    category("proficiencies", [
      leaf(t("weapon_category"), "proficiencies.weapon_types"),
      leaf(t("weapon_specific"), "proficiencies.weapon_ids"),
      leaf(t("armor_category"), "proficiencies.armor_types"),
      leaf(t("armor_specific"), "proficiencies.armor_ids"),
      leaf(t("language"), "proficiencies.language_ids"),
      leaf(t("tool_specific"), "proficiencies.tool_ids"),
    ]),
    category("defenses", [
      leaf(t("condition"), "condition_defenses"),
      leaf(t("damage"), "damage_defenses"),
    ]),
    category("hit_points", [leaf(t("maximum"), "hit_points.maximum")]),
    category("senses", [
      leaf(t("tremorsense"), "senses.tremorsense"),
      leaf(t("darkvision"), "senses.darkvision"),
      leaf(t("blindsight"), "senses.blindsight"),
      leaf(t("truesight"), "senses.truesight"),
    ]),
    category("saving_throw", fieldItems(abilities, "abilities", saveFields)),
    category("speed", [
      leaf(t("walk"), "speed.walk"),
      leaf(t("swim"), "speed.swim"),
      leaf(t("climb"), "speed.climb"),
      leaf(t("burrow"), "speed.burrow"),
      leaf(t("fly"), "speed.fly"),
    ]),
  ].sort((a, b) => a.label.localeCompare(b.label));
  return categories;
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
  age: { en: "Age (years)", it: "Età (anni)" },
  alignment: { en: "Alignment", it: "Allineamento" },
  armor_category: { en: "Armor (Category)", it: "Armatura (Categoria)" },
  armor_class: { en: "Armor Class", it: "Classe Armatura" },
  armor_specific: { en: "Armor (Specific)", it: "Armatura (Specifica)" },
  blindsight: { en: "Blindsight", it: "Vista Cieca" },
  burrow: { en: "Burrow", it: "Scavo" },
  climb: { en: "Climb", it: "Scalata" },
  condition: { en: "Condition", it: "Condizione" },
  damage: { en: "Damage", it: "Danno" },
  darkvision: { en: "Darkvision", it: "Scurovisione" },
  defenses: { en: "Defense", it: "Difesa" },
  fly: { en: "Fly", it: "Volo" },
  height_cm: { en: "Height (cm)", it: "Altezza (cm)" },
  hit_points: { en: "Hit Points", it: "Punti Ferita" },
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
  speed: { en: "Speed", it: "Velocità" },
  swim: { en: "Swim", it: "Nuoto" },
  tool_specific: { en: "Tool (Specific)", it: "Strumento (Specifico)" },
  tremorsense: { en: "Tremorsense", it: "Percezione Tellurica" },
  truesight: { en: "Truesight", it: "Vista Pura" },
  walk: { en: "Walk", it: "Camminata" },
  weapon_category: { en: "Weapon (Category)", it: "Arma (Categoria)" },
  weapon_specific: { en: "Weapon (Specific)", it: "Arma (Specifica)" },
  weight_g: { en: "Weight (g)", it: "Peso (g)" },
};
