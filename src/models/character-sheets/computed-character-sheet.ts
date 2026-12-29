import { creatureSizes, type CreatureSize } from "../types/creature-size";
import { creatureSkills, type CreatureSkill } from "../types/creature-skill";
import { resolveBenefitDescription } from "./benefits/resolve";
import { computeActivatableBenefits } from "./benefits/usage";
import { evaluateConditions } from "./contributions/conditions";
import { computeCurrencies } from "./contributions/currencies";
import { computeDefenses } from "./contributions/defenses";
import { computeProficiencies } from "./contributions/proficiencies";
import { computeSpells } from "./contributions/spells";
import { computeTraits } from "./contributions/traits";
import { collectContributions } from "./sources/collect";
import { resolveStatistics } from "./statistics/resolve";
import type { CreatureAbility } from "../types/creature-ability";
import type { CharacterSheet, CharacterDefense } from "./character-sheet";
import type { SheetCatalogue } from "./choices/resources";
import type { ComputedStatistic } from "./contribution";
import type { FormulaValue } from "./formula";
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
  background_tool_variant_id: string | null;
  carrying_capacity: { size: CreatureSize | null; size_modifier: ComputedStatistic };
  choices: ReturnType<typeof collectContributions>["choices"];
  classes: ComputedCharacterClass[];
  condition_defenses: Record<string, CharacterDefense>;
  damage_defenses: Record<string, CharacterDefense>;
  defense_contributions: ReturnType<typeof computeDefenses>["defense_contributions"];
  defense_sources: ReturnType<typeof computeDefenses>["defense_sources"];
  feats: (Omit<ReturnType<typeof collectContributions>["feats"][number], "benefits"> & {
    benefits: ReturnType<typeof visibleBenefits>;
  })[];
  height_cm: ComputedStatistic;
  inventory: ReturnType<typeof computeCurrencies> & { items: ReturnType<typeof inventoryItems> };
  hit_points: { maximum: ComputedStatistic };
  initiative: ComputedStatistic;
  level: number;
  proficiencies: ReturnType<typeof computeProficiencies>;
  spells: ReturnType<typeof computeSpells>;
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
  catalogue?: SheetCatalogue,
): ComputedCharacterSheet {
  const contributions = collectContributions(sheet, catalogue);
  const resolved = resolveStatistics(contributions.groups, sheet.levels.length, sheet.illumination);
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
    backgroundToolVariant,
    classes,
    classNotes,
    currencies,
    defenses,
    feats,
    proficiencies,
    spells,
    activatableBenefits,
    traits,
  }: ReturnType<typeof collectContributions>,
  { resultFor, values }: ReturnType<typeof resolveStatistics>,
  catalogue?: SheetCatalogue,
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

  const computedTraits = computeTraits(traits, values);
  const sizeModifier = resultFor("carrying_capacity.size_modifier");
  const sizeIndex =
    computedTraits.size === null
      ? null
      : creatureSizes.indexOf(computedTraits.size) + Math.trunc(sizeModifier.value ?? 0);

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
    background_tool_variant_id: backgroundToolVariant ?? null,
    carrying_capacity: {
      size:
        sizeIndex === null
          ? null
          : creatureSizes[Math.max(0, Math.min(sizeIndex, creatureSizes.length - 1))]!,
      size_modifier: sizeModifier,
    },
    choices,
    classes,
    ...computeDefenses(defenses, values, catalogue),
    ...computedTraits,
    feats: evaluateConditions(feats, values)
      .filter((grant) => grant.status === "applied")
      .map((grant) => ({ ...grant, benefits: visibleBenefits(grant.benefits, values) })),
    height_cm: resultFor("height_cm"),
    inventory: {
      ...computeCurrencies(currencies, values, sheet.inventory),
      items: inventoryItems(sheet.inventory.items, catalogue),
    },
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
    spells: computeSpells(spells, values, catalogue),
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
// Current and Future Benefits
//------------------------------------------------------------------------------

function visibleBenefits(
  entries: ReturnType<typeof collectContributions>["speciesBenefits"],
  values: Record<string, FormulaValue>,
) {
  const level = Number(values["@level"] ?? 0);
  return evaluateConditions(entries, values)
    .filter((entry) => entry.status === "applied")
    .map((entry) => ({
      ...entry,
      description: resolveBenefitDescription(entry, values),
      unlock_level: entry.minimum_level && entry.minimum_level > level ? entry.minimum_level : null,
    }));
}

//------------------------------------------------------------------------------
// Inventory Items
//------------------------------------------------------------------------------

function inventoryItems(items: CharacterSheet["inventory"]["items"], catalogue?: SheetCatalogue) {
  return items.map((item) => {
    const id = item.equipment_id;
    const resource =
      catalogue?.armor?.get(id) ??
      catalogue?.weapon?.get(id) ??
      catalogue?.item?.get(id) ??
      catalogue?.tool?.get(id);
    return {
      ...item,
      resource,
      weight_g: resource?.weight == null ? null : resource.weight * item.quantity,
    };
  });
}
