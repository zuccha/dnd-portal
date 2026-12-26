import { creatureAbilities, type CreatureAbility } from "../types/creature-ability";
import { creatureSkills, skillToAbility, type CreatureSkill } from "../types/creature-skill";
import {
  computeStatistic,
  type ComputedStatistic,
  type ContributionOrigin,
  type StatisticContribution,
} from "./contribution.ts";
import {
  compileFormula,
  type CompiledFormula,
  FormulaError,
  formulaDependencyOrder,
} from "./formula.ts";
import type { ActiveSourceCatalogue } from "../catalogue/catalogue";
import type {
  CharacterDefense,
  CharacterSheet,
  CharacterStatistic,
  ContributionWithTarget,
  DefenseContribution,
  ProficiencyContribution,
  TraitContribution,
} from "./character-sheet.ts";

//------------------------------------------------------------------------------
// Computed Character Class
//------------------------------------------------------------------------------

export type ComputedCharacterClass = {
  class_id: string;
  level: number;
  subclass_id: string | null;
};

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
  age: ComputedStatistic;
  armor_class: ComputedStatistic;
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
// Shield Bonus
//------------------------------------------------------------------------------

export const shieldBonus = 2;

//------------------------------------------------------------------------------
// Compute Character Sheet
//------------------------------------------------------------------------------

export function computeCharacterSheet(
  sheet: CharacterSheet,
  catalogue?: ActiveSourceCatalogue,
): ComputedCharacterSheet {
  const groups: Record<string, StatisticContribution[]> = {};
  for (const { default: formula, variable } of Object.values(statistics)) {
    groups[variable] =
      formula === undefined ? [] : [{ formula, operation: "set", origin: { kind: "default" } }];
  }

  const defenses: (DefenseContribution & { origin: ContributionOrigin })[] = [];
  const proficiencies: SourcedProficiency[] = [];
  const traits: (TraitContribution & { origin: ContributionOrigin })[] = [];

  function apply(entry: ContributionWithTarget, origin: ContributionOrigin) {
    if (!("value" in entry)) {
      const { target, ...definition } = entry;
      groups[statistics[target].variable]!.push({ ...definition, origin });
    } else if (entry.target === "damage_defenses" || entry.target === "condition_defenses") {
      defenses.push({ ...entry, origin });
    } else if (entry.operation === "set") {
      traits.push({ ...entry, origin });
    } else {
      proficiencies.push({ ...entry, origin });
    }
  }

  for (const entry of sheet.base) apply(entry, { kind: "base" });

  const species = sheet.species_id ? catalogue?.species.get(sheet.species_id) : undefined;
  const sizes = species?.sizes;
  let size = sheet.species_id ? sheet.species_size : null;
  if (sizes?.length === 1) size = sizes[0]!;
  else if (sizes && size && !sizes.includes(size)) size = null;

  if (size && sheet.species_id) {
    apply(
      { operation: "set", target: "size", value: size },
      { id: sheet.species_id, kind: "species" },
    );
  }

  if (species) {
    groups[statistics["speed.walk"].variable]!.push({
      formula: String(species.speed),
      operation: "set",
      origin: { id: species.id, kind: "species" },
    });
    for (const benefit of species.benefits) {
      const origin = { benefit_id: benefit.id, id: species.id, kind: "species" } as const;
      for (const entry of benefit.contributions) {
        const condition =
          benefit.condition && entry.condition
            ? `(${benefit.condition}) && (${entry.condition})`
            : (benefit.condition ?? entry.condition);
        apply({ ...entry, condition }, origin);
      }
    }
  }

  const classes = new Map<string, ComputedCharacterClass>();
  for (const [index, { class_id, hit_points, subclass_id }] of sheet.levels.entries()) {
    const previous = classes.get(class_id);
    classes.set(class_id, {
      class_id,
      level: (previous?.level ?? 0) + 1,
      subclass_id: subclass_id ?? previous?.subclass_id ?? null,
    });
    groups[statistics["hit_points.maximum"].variable]!.push({
      formula: `max(1, ${hit_points} + @con_mod)`,
      operation: "add",
      origin: { class_id, kind: "level", level: index + 1 },
    });
  }

  if (sheet.shield_equipped) {
    groups[statistics.armor_class.variable]!.push({
      formula: String(shieldBonus),
      operation: "add",
      origin: { id: "shield", kind: "equipment" },
    });
  }
  const classNotes = collectProficiencies(sheet, proficiencies, catalogue);
  for (const { description: _description, id, ...entry } of sheet.custom) {
    apply(entry, { id, kind: "custom" });
  }
  const compiled = new Map<string, CompiledFormula>();
  const graph: Record<string, { references: string[] }> = {};
  for (const { maximum, variable } of Object.values(statistics)) {
    const dependencies = new Set<string>();
    for (const entry of groups[variable]!) {
      if (entry.operation === "add" && maximum !== undefined) entry.maximum ??= maximum;
      for (const source of [
        entry.condition,
        "formula" in entry && entry.operation !== "add_dice" && entry.operation !== "subtract_dice"
          ? entry.formula
          : undefined,
        entry.operation === "add" ? entry.maximum : undefined,
      ]) {
        if (source === undefined) continue;
        try {
          const formula =
            compiled.get(source) ?? compileFormula(source, allowedStatisticReferences);
          compiled.set(source, formula);
          for (const ref of formula.references) dependencies.add(ref);
        } catch (error) {
          // computeStatistic reports invalid expressions on the individual contribution.
          if (!(error instanceof FormulaError)) throw error;
        }
      }
    }
    graph[variable] = { references: [...dependencies] };
  }

  const results: Record<string, ComputedStatistic> = {};
  const values: Record<string, number> = { "@level": sheet.levels.length };
  for (const key of formulaDependencyOrder(graph)) {
    const result = computeStatistic(
      { contributions: groups[key]! },
      allowedStatisticReferences,
      values,
      compiled,
    );
    results[key] = result;
    if (result.value !== undefined) values[key] = result.value;
  }

  function resultFor(target: CharacterStatistic) {
    return results[statistics[target].variable]!;
  }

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
    age: resultFor("age"),
    armor_class: resultFor("armor_class"),
    classes: [...classes.values()],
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
// Collect Class and Background Proficiencies
//------------------------------------------------------------------------------

function collectProficiencies(
  sheet: CharacterSheet,
  entries: SourcedProficiency[],
  catalogue?: ActiveSourceCatalogue,
) {
  const first = sheet.levels[0];
  const initial = first && catalogue?.character_class.get(first.class_id);
  const background = sheet.background_id
    ? catalogue?.background.get(sheet.background_id)
    : undefined;
  if (background?.tool_proficiency_id) {
    entries.push({
      operation: "grant",
      origin: { id: background.id, kind: "background" },
      target: "proficiencies.tool_ids",
      value: background.tool_proficiency_id,
    });
  }
  const classOrigin = initial && { class_id: initial.id, kind: "level" as const, level: 1 };
  if (initial && classOrigin) {
    for (const value of initial.armor_proficiencies) {
      entries.push({
        operation: "grant",
        origin: classOrigin,
        target: "proficiencies.armor_types",
        value,
      });
    }
    for (const value of initial.weapon_proficiencies) {
      entries.push({
        operation: "grant",
        origin: classOrigin,
        target: "proficiencies.weapon_types",
        value,
      });
    }
    for (const value of initial.tool_proficiency_ids) {
      entries.push({
        operation: "grant",
        origin: classOrigin,
        target: "proficiencies.tool_ids",
        value,
      });
    }
  }

  return {
    armor_extra: initial &&
      classOrigin && { origin: classOrigin, value: initial.armor_proficiencies_extra },
    weapon_extra: initial &&
      classOrigin && { origin: classOrigin, value: initial.weapon_proficiencies_extra },
  };
}

//------------------------------------------------------------------------------
// Evaluate Conditional Contributions
//------------------------------------------------------------------------------

function evaluateConditions<T extends { condition?: string }>(
  entries: T[],
  values: Record<string, number>,
) {
  return entries.map((entry) => {
    try {
      if (entry.condition) {
        const active = compileFormula(entry.condition, allowedStatisticReferences).evaluate(values);
        if (typeof active !== "boolean") throw new Error("Expected a boolean condition");
        if (!active) return { ...entry, status: "condition_not_met" as const };
      }
      return { ...entry, status: "applied" as const };
    } catch (error) {
      return { ...entry, error: String(error), status: "error" as const };
    }
  });
}

//------------------------------------------------------------------------------
// Compute Traits
//------------------------------------------------------------------------------

function computeTraits(
  entries: (TraitContribution & { origin: ContributionOrigin })[],
  values: Record<string, number>,
) {
  const trait_contributions = evaluateConditions(entries, values);
  const result: {
    [K in TraitContribution["target"]]: Extract<TraitContribution, { target: K }>["value"] | null;
  } = { alignment: null, size: null };
  for (const entry of trait_contributions) {
    if (entry.status !== "applied") continue;
    if (entry.target === "alignment") result.alignment = entry.value;
    else result.size = entry.value;
  }
  return { ...result, trait_contributions };
}

//------------------------------------------------------------------------------
// Compute Defenses
//------------------------------------------------------------------------------

function computeDefenses(
  entries: (DefenseContribution & { origin: ContributionOrigin })[],
  values: Record<string, number>,
) {
  const defense_contributions = evaluateConditions(entries, values);
  const result: Record<DefenseContribution["target"], Record<string, CharacterDefense>> = {
    condition_defenses: {},
    damage_defenses: {},
  };
  for (const { operation, status, target, value } of defense_contributions) {
    if (status !== "applied") continue;
    if (operation === "revoke") delete result[target][value];
    else result[target][value] = operation;
  }
  return { ...result, defense_contributions };
}

//------------------------------------------------------------------------------
// Compute Proficiencies
//------------------------------------------------------------------------------

function computeProficiencies(
  entries: SourcedProficiency[],
  values: Record<string, number>,
  classNotes: ReturnType<typeof collectProficiencies>,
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
    ...classNotes,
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
// Statistic Definition
//------------------------------------------------------------------------------

type StatisticDefinition = {
  default?: string;
  maximum?: string;
  variable: string;
};

//------------------------------------------------------------------------------
// Character Statistics
//------------------------------------------------------------------------------

const baseStatistics: Record<
  Exclude<CharacterStatistic, `skills.${string}` | `abilities.${CreatureAbility}.save${string}`>,
  StatisticDefinition
> = {
  "abilities.charisma.maximum": { default: "20", variable: "@cha_max" },
  "abilities.charisma.modifier": { default: "floor((@cha - 10) / 2)", variable: "@cha_mod" },
  "abilities.charisma.score": { default: "10", maximum: "@cha_max", variable: "@cha" },
  "abilities.constitution.maximum": { default: "20", variable: "@con_max" },
  "abilities.constitution.modifier": { default: "floor((@con - 10) / 2)", variable: "@con_mod" },
  "abilities.constitution.score": { default: "10", maximum: "@con_max", variable: "@con" },
  "abilities.dexterity.maximum": { default: "20", variable: "@dex_max" },
  "abilities.dexterity.modifier": { default: "floor((@dex - 10) / 2)", variable: "@dex_mod" },
  "abilities.dexterity.score": { default: "10", maximum: "@dex_max", variable: "@dex" },
  "abilities.intelligence.maximum": { default: "20", variable: "@int_max" },
  "abilities.intelligence.modifier": { default: "floor((@int - 10) / 2)", variable: "@int_mod" },
  "abilities.intelligence.score": { default: "10", maximum: "@int_max", variable: "@int" },
  "abilities.strength.maximum": { default: "20", variable: "@str_max" },
  "abilities.strength.modifier": { default: "floor((@str - 10) / 2)", variable: "@str_mod" },
  "abilities.strength.score": { default: "10", maximum: "@str_max", variable: "@str" },
  "abilities.wisdom.maximum": { default: "20", variable: "@wis_max" },
  "abilities.wisdom.modifier": { default: "floor((@wis - 10) / 2)", variable: "@wis_mod" },
  "abilities.wisdom.score": { default: "10", maximum: "@wis_max", variable: "@wis" },
  "age": { variable: "@age" },
  "armor_class": { default: "10 + @dex_mod", variable: "@ac" },
  "height_cm": { variable: "@height_cm" },
  "hit_points.maximum": { default: "0", variable: "@max_hp" },
  "initiative": { default: "@dex_mod", variable: "@initiative" },
  "proficiency_bonus": { default: "2 + floor((@level - 1) / 4)", variable: "@pb" },
  "senses.blindsight": { default: "0", variable: "@blindsight" },
  "senses.darkvision": { default: "0", variable: "@darkvision" },
  "senses.tremorsense": { default: "0", variable: "@tremorsense" },
  "senses.truesight": { default: "0", variable: "@truesight" },
  "speed.burrow": { default: "0", variable: "@burrow_speed" },
  "speed.climb": { default: "0", variable: "@climb_speed" },
  "speed.fly": { default: "0", variable: "@fly_speed" },
  "speed.swim": { default: "0", variable: "@swim_speed" },
  "speed.walk": { default: "900", variable: "@speed" },
  "weight_g": { variable: "@weight_g" },
};

//------------------------------------------------------------------------------
// Saving Throw Statistics
//------------------------------------------------------------------------------

export const statistics = { ...baseStatistics } as Record<CharacterStatistic, StatisticDefinition>;
for (const ability of creatureAbilities) {
  const score = baseStatistics[`abilities.${ability}.score`].variable;
  const modifier = baseStatistics[`abilities.${ability}.modifier`].variable;
  const proficiency = `${score}_save_prof`;
  statistics[`abilities.${ability}.save_proficiency`] = { default: "0", variable: proficiency };
  statistics[`abilities.${ability}.save`] = {
    default: `${modifier} + floor(${proficiency} * @pb)`,
    variable: `${score}_save`,
  };
}

//------------------------------------------------------------------------------
// Skill Statistics
//------------------------------------------------------------------------------

for (const skill of creatureSkills) {
  const ability = skillToAbility[skill];
  const modifier = baseStatistics[`abilities.${ability}.modifier`].variable;
  const proficiency = `@${skill}_prof`;
  statistics[`skills.${skill}.proficiency`] = { default: "0", variable: proficiency };
  statistics[`skills.${skill}.modifier`] = {
    default: `${modifier} + floor(${proficiency} * @pb)`,
    variable: `@${skill}`,
  };
  statistics[`skills.${skill}.passive`] = {
    default: `10 + @${skill}`,
    variable: `@${skill}_passive`,
  };
}

//------------------------------------------------------------------------------
// Allowed Variables
//------------------------------------------------------------------------------

export const allowedStatisticReferences = Object.fromEntries(
  [...Object.values(statistics), { variable: "@level" }].map(({ variable }) => [
    variable,
    "number" as const,
  ]),
);
