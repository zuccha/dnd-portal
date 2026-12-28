import { creatureSkills, type CreatureSkill } from "../types/creature-skill";
import { computeActivatableBenefits } from "./benefits/usage";
import { evaluateConditions } from "./contributions/conditions";
import { computeDefenses } from "./contributions/defenses";
import { computeProficiencies } from "./contributions/proficiencies";
import { computeTraits } from "./contributions/traits";
import { collectContributions } from "./sources/collect";
import { resolveStatistics } from "./statistics/resolve";
import type { ActiveSourceCatalogue } from "../catalogue/catalogue";
import type { CreatureAbility } from "../types/creature-ability";
import type { CharacterSheet, CharacterDefense } from "./character-sheet";
import type { ComputedStatistic } from "./contribution";
import type { ComputedCharacterClass } from "./sources/levels";

//------------------------------------------------------------------------------
// Sheet Exports
//------------------------------------------------------------------------------

export type { ComputedCharacterClass };
export { shieldBonus } from "./sources/equipment";
export { statistics, allowedStatisticReferences } from "./statistics/definitions";

//------------------------------------------------------------------------------
// Computed Character Sheet
//------------------------------------------------------------------------------

export type ComputedCharacterSheet = ReturnType<typeof computeTraits> & {
  abilities: Record<
    CreatureAbility,
    {
      maximum: ComputedStatistic;
      modifier: ComputedStatistic;
      save: ComputedStatistic;
      save_proficiency: ComputedStatistic;
      score: ComputedStatistic;
    }
  >;
  activatable_benefits: ReturnType<typeof computeActivatableBenefits>;
  age: ComputedStatistic;
  armor_class: ComputedStatistic;
  choices: ReturnType<typeof collectContributions>["choices"];
  classes: ComputedCharacterClass[];
  condition_defenses: Record<string, CharacterDefense>;
  damage_defenses: Record<string, CharacterDefense>;
  defense_contributions: ReturnType<typeof computeDefenses>["defense_contributions"];
  height_cm: ComputedStatistic;
  hit_points: { maximum: ComputedStatistic };
  initiative: ComputedStatistic;
  level: number;
  proficiencies: ReturnType<typeof computeProficiencies>;
  proficiency_bonus: ComputedStatistic;
  senses: {
    blindsight: ComputedStatistic;
    darkvision: ComputedStatistic;
    tremorsense: ComputedStatistic;
    truesight: ComputedStatistic;
  };
  skills: Record<
    CreatureSkill,
    {
      modifier: ComputedStatistic;
      passive: ComputedStatistic;
      proficiency: ComputedStatistic;
    }
  >;
  species_benefits: ReturnType<typeof visibleBenefits>;
  speed: {
    burrow: ComputedStatistic;
    climb: ComputedStatistic;
    fly: ComputedStatistic;
    swim: ComputedStatistic;
    walk: ComputedStatistic;
  };
  weight_g: ComputedStatistic;
};

//------------------------------------------------------------------------------
// Compute Character Sheet
//------------------------------------------------------------------------------

export function computeCharacterSheet(
  sheet: CharacterSheet,
  catalogue?: ActiveSourceCatalogue,
): ComputedCharacterSheet {
  const contributions = collectContributions(sheet, catalogue);
  const resolved = resolveStatistics(contributions.groups, sheet.levels.length);
  return buildComputedCharacterSheet(sheet, contributions, resolved, catalogue);
}

//------------------------------------------------------------------------------
// Build Computed Character Sheet
//------------------------------------------------------------------------------

function buildComputedCharacterSheet(
  sheet: CharacterSheet,
  {
    choices,
    speciesBenefits,
    classes,
    classNotes,
    defenses,
    proficiencies,
    activatableBenefits,
    traits,
  }: ReturnType<typeof collectContributions>,
  { resultFor, values }: ReturnType<typeof resolveStatistics>,
  catalogue?: ActiveSourceCatalogue,
): ComputedCharacterSheet {
  function ability(name: CreatureAbility) {
    return {
      maximum: resultFor(`abilities.${name}.maximum`),
      modifier: resultFor(`abilities.${name}.modifier`),
      save: resultFor(`abilities.${name}.save`),
      save_proficiency: resultFor(`abilities.${name}.save_proficiency`),
      score: resultFor(`abilities.${name}.score`),
    };
  }

  const skills = {} as ComputedCharacterSheet["skills"];
  for (const skill of creatureSkills) {
    skills[skill] = {
      modifier: resultFor(`skills.${skill}.modifier`),
      passive: resultFor(`skills.${skill}.passive`),
      proficiency: resultFor(`skills.${skill}.proficiency`),
    };
  }

  return {
    abilities: {
      charisma: ability("charisma"),
      constitution: ability("constitution"),
      dexterity: ability("dexterity"),
      intelligence: ability("intelligence"),
      strength: ability("strength"),
      wisdom: ability("wisdom"),
    },
    activatable_benefits: computeActivatableBenefits(activatableBenefits, values, sheet.spent_uses),
    age: resultFor("age"),
    armor_class: resultFor("armor_class"),
    choices,
    classes,
    ...computeDefenses(defenses, values),
    ...computeTraits(traits, values),
    height_cm: resultFor("height_cm"),
    hit_points: {
      maximum: resultFor("hit_points.maximum"),
    },
    initiative: resultFor("initiative"),
    level: sheet.levels.length,
    proficiencies: computeProficiencies(proficiencies, values, classNotes, catalogue),
    proficiency_bonus: resultFor("proficiency_bonus"),
    senses: {
      blindsight: resultFor("senses.blindsight"),
      darkvision: resultFor("senses.darkvision"),
      tremorsense: resultFor("senses.tremorsense"),
      truesight: resultFor("senses.truesight"),
    },
    skills,
    species_benefits: visibleBenefits(speciesBenefits, values),
    speed: {
      burrow: resultFor("speed.burrow"),
      climb: resultFor("speed.climb"),
      fly: resultFor("speed.fly"),
      swim: resultFor("speed.swim"),
      walk: resultFor("speed.walk"),
    },
    weight_g: resultFor("weight_g"),
  };
}

//------------------------------------------------------------------------------
// Current and Future Species Benefits
//------------------------------------------------------------------------------

function visibleBenefits(
  entries: ReturnType<typeof collectContributions>["speciesBenefits"],
  values: Record<string, number>,
) {
  const evaluated = evaluateConditions(entries, values);
  type VisibleBenefit = (typeof evaluated)[number] & { unlock_level: number | null };

  return evaluated.flatMap<VisibleBenefit>((entry) => {
    if (entry.status === "applied") return [{ ...entry, unlock_level: null }];
    if (entry.status === "error" || !entry.condition?.includes("@level")) return [];
    for (let level = (values["@level"] ?? 0) + 1; level <= 20; level++) {
      if (
        evaluateConditions([{ condition: entry.condition }], { ...values, "@level": level })[0]
          ?.status === "applied"
      )
        return [{ ...entry, unlock_level: level }];
    }
    return [];
  });
}
