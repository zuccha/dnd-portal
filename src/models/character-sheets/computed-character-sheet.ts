import type { EquipmentArea } from "~/models/types/equipment-area";
import { creatureSkills, type CreatureSkill } from "../types/creature-skill";
import { computeAttackActions } from "./attacks";
import { resolveBenefitDescription } from "./benefits/description";
import { computeActivatableBenefits } from "./benefits/usage";
import { choiceIssues } from "./choices/issues";
import { evaluateConditions } from "./contributions/conditions";
import { computeCurrencies } from "./contributions/currencies";
import { computeDefenses } from "./contributions/defenses";
import { computeSpells } from "./contributions/spells";
import { computeInventoryItems } from "./inventory";
import { collectContributions } from "./sources/collect";
import { attackProfiles, type AttackProfile } from "./statistics/definitions";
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
export { statistics, allowedStatisticReferences } from "./statistics/definitions";

//------------------------------------------------------------------------------
// Computed Character Sheet
//------------------------------------------------------------------------------

export type ComputedCharacterSheet = ReturnType<typeof resolveStatistics>["traits"] & {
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
  attack_actions: ReturnType<typeof computeAttackActions>;
  attacks: Record<
    AttackProfile,
    {
      attack_bonus: ComputedStatistic;
      damage_bonus: ComputedStatistic;
      save_dc: ComputedStatistic;
    }
  >;
  attunement: { maximum: ComputedStatistic; used: number };
  background_tool_variant_id: string | null;
  carrying_capacity: {
    current: number;
    drag_lift_push: ComputedStatistic;
    maximum: ComputedStatistic;
  };
  choice_issues: ReturnType<typeof choiceIssues>;
  choices: ReturnType<typeof collectContributions>["choices"];
  classes: ComputedCharacterClass[];
  condition_defenses: Record<string, CharacterDefense>;
  damage_defenses: Record<string, CharacterDefense>;
  defense_contributions: ReturnType<typeof computeDefenses>["defense_contributions"];
  defense_sources: ReturnType<typeof computeDefenses>["defense_sources"];
  equipment_capacity: Record<EquipmentArea, ComputedStatistic>;
  feats: (Omit<ReturnType<typeof collectContributions>["feats"][number], "benefits"> & {
    benefits: ReturnType<typeof visibleBenefits>;
  })[];
  height_cm: ComputedStatistic;
  inventory: ReturnType<typeof computeCurrencies> & ReturnType<typeof computeInventoryItems>;
  hit_points: { maximum: ComputedStatistic };
  initiative: ComputedStatistic;
  level: number;
  proficiencies: ReturnType<typeof resolveStatistics>["proficiencies"];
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
    ignore_armor_penalty: ReturnType<
      typeof resolveStatistics
    >["speedFlags"]["speed.ignore_armor_penalty"];
    ignore_encumbrance_penalty: ReturnType<
      typeof resolveStatistics
    >["speedFlags"]["speed.ignore_encumbrance_penalty"];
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
  const resolved = resolveStatistics(sheet, contributions, catalogue);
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
    currencies,
    defenses,
    equipmentScopes,
    feats,
    spells,
    activatableBenefits,
  }: ReturnType<typeof collectContributions>,
  {
    proficiencies,
    resultFor,
    speedFlags,
    traits: computedTraits,
    values,
    withEquipment,
  }: ReturnType<typeof resolveStatistics>,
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

  const attacks = {} as ComputedCharacterSheet["attacks"];
  for (const profile of attackProfiles) {
    attacks[profile] = {
      attack_bonus: resultFor(`attacks.${profile}.attack_bonus`),
      damage_bonus: resultFor(`attacks.${profile}.damage_bonus`),
      save_dc: resultFor(`attacks.${profile}.save_dc`),
    };
  }

  const activeFeats = evaluateConditions(feats, values).filter(
    (grant) => grant.status === "applied",
  );
  const coins = computeCurrencies(currencies, values, sheet.inventory);
  const inventory = computeInventoryItems(
    sheet.inventory,
    catalogue,
    equipmentScopes,
    values,
    sheet.spent_uses,
  );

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
    attack_actions: computeAttackActions(inventory, proficiencies, withEquipment),
    attacks,
    attunement: {
      maximum: resultFor("attunement.maximum"),
      used: inventory.items.reduce((n, i) => (i.attuned ? n + i.attunement_cost : n), 0),
    },
    background_tool_variant_id: backgroundToolVariant ?? null,
    choice_issues: choiceIssues(sheet, catalogue, choices, backgroundToolVariant, activeFeats),
    choices,
    classes,
    ...computeDefenses(defenses, values, catalogue),
    ...computedTraits,
    carrying_capacity: {
      ...computedTraits.carrying_capacity,
      current: inventory.carried_weight_g + coins.weight_g,
      drag_lift_push: resultFor("carrying_capacity.drag_lift_push"),
      maximum: resultFor("carrying_capacity.maximum"),
    },
    equipment_capacity: {
      accessory: resultFor("equipment_capacity.accessory"),
      armor: resultFor("equipment_capacity.armor"),
      cloak: resultFor("equipment_capacity.cloak"),
      clothing: resultFor("equipment_capacity.clothing"),
      footwear: resultFor("equipment_capacity.footwear"),
      gloves: resultFor("equipment_capacity.gloves"),
      headwear: resultFor("equipment_capacity.headwear"),
      held: resultFor("equipment_capacity.held"),
    },
    feats: activeFeats.map((grant) => ({
      ...grant,
      benefits: visibleBenefits(grant.benefits, values),
    })),
    height_cm: resultFor("height_cm"),
    inventory: {
      ...coins,
      ...inventory,
    },
    hit_points: {
      maximum: resultFor("hit_points.maximum"),
    },
    initiative: resultFor("initiative"),
    level: sheet.levels.length,
    proficiencies,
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
      ignore_armor_penalty: speedFlags["speed.ignore_armor_penalty"],
      ignore_encumbrance_penalty: speedFlags["speed.ignore_encumbrance_penalty"],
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
