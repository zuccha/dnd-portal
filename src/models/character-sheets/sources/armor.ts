import { creatureSkills, skillToAbility } from "../../types/creature-skill";
import type { Armor } from "../../resources/equipment/armors/armor";
import type { CharacterSheet } from "../character-sheet";
import type { SheetCatalogue } from "../choices/resources";
import type { StatisticContribution } from "../contribution";
import type { registerProficiencies } from "../contributions/proficiencies";
import type { CharacterStatistic } from "../statistics/definitions";
import type { ApplyContribution } from "./collect";

//------------------------------------------------------------------------------
// Equipped Armor and Shields
//------------------------------------------------------------------------------

export function collectArmor(sheet: CharacterSheet, catalogue?: SheetCatalogue) {
  const worn = [];
  const shields = [];
  for (const item of sheet.inventory.items) {
    if (!item.equipped) continue;
    const armor = catalogue?.armor?.get(item.equipment_id);
    if (!armor) continue;
    if (armor.type === "shield") {
      shields.push({
        bonus: armor.armor_class_modifier,
        equipmentId: item.equipment_id,
        id: item.id,
      });
      continue;
    }
    worn.push({ armor, equipmentId: item.equipment_id, id: item.id, type: armor.type });
  }
  return { shields, worn };
}

//------------------------------------------------------------------------------
// Armor Contributions
//------------------------------------------------------------------------------

export function applyArmor({ worn }: ReturnType<typeof collectArmor>, apply: ApplyContribution) {
  for (const { armor, id } of worn) {
    const origin = { id, kind: "equipment" } as const;
    apply(
      { formula: armorClassFormula(armor), operation: "set_base", target: "armor_class" },
      origin,
    );
    if (armor.imposes_stealth_disadvantage) {
      apply({ operation: "disadvantage", target: "skills.stealth.modifier" }, origin);
    }
    const requirements = armorAbilities.flatMap((ability) => {
      const minimum = armor[`required_${ability}`];
      return minimum > 0 ? [`@${ability} < ${minimum}`] : [];
    });
    if (requirements.length) {
      apply(
        {
          condition: `!@ignore_armor_penalty && (${requirements.join(" || ")})`,
          formula: "-3m",
          operation: "add",
          target: "speed.walk",
        },
        origin,
      );
    }
  }
}

//------------------------------------------------------------------------------
// Armor Ability Keys
//------------------------------------------------------------------------------

const armorAbilities = ["cha", "con", "dex", "int", "str", "wis"] as const;

//------------------------------------------------------------------------------
// Armor Class Formula
//------------------------------------------------------------------------------

function armorClassFormula(armor: Armor) {
  const terms = [String(armor.base_armor_class + armor.armor_class_modifier)];
  for (const ability of armorAbilities) {
    const limit = armor[`armor_class_max_${ability}_modifier`];
    const modifier = `@${ability}_mod`;
    if (limit == null) terms.push(modifier);
    else if (limit > 0) terms.push(`min(${modifier}, ${limit})`);
  }
  return terms.join(" + ");
}

//------------------------------------------------------------------------------
// Shield Bonus
//------------------------------------------------------------------------------

export function shieldBonus(
  shields: ReturnType<typeof collectArmor>["shields"],
  proficiencies: ReturnType<typeof registerProficiencies>,
): StatisticContribution | undefined {
  const trained = proficiencies.armor_types.some(({ value }) => value === "shield");
  let best: (typeof shields)[number] | undefined;
  for (const shield of shields) {
    if (!trained && !proficiencies.armors.some(({ value }) => value === shield.equipmentId))
      continue;
    if (!best || shield.bonus > best.bonus) best = shield;
  }
  if (!best) return;
  return {
    formula: String(best.bonus),
    operation: "add",
    origin: { id: best.id, kind: "equipment" },
  };
}

//------------------------------------------------------------------------------
// Untrained Armor Rolls
//------------------------------------------------------------------------------

const untrainedRolls: CharacterStatistic[] = [
  "abilities.strength.modifier",
  "abilities.strength.save",
  "abilities.dexterity.modifier",
  "abilities.dexterity.save",
  "initiative",
  ...creatureSkills
    .filter(
      (skill) => skillToAbility[skill] === "strength" || skillToAbility[skill] === "dexterity",
    )
    .map((skill) => `skills.${skill}.modifier` as const),
];

//------------------------------------------------------------------------------
// Armor Training Penalties
//------------------------------------------------------------------------------

export function armorPenalties(
  worn: ReturnType<typeof collectArmor>["worn"],
  proficiencies: ReturnType<typeof registerProficiencies>,
) {
  const penalties = worn
    .filter(
      (item) =>
        !proficiencies.armor_types.some(({ value }) => value === item.type) &&
        !proficiencies.armors.some(({ value }) => value === item.equipmentId),
    )
    .map(({ id }) => ({
      operation: "disadvantage" as const,
      origin: { id, kind: "equipment" as const },
      status: "applied" as const,
    }));
  return { penalties, targets: untrainedRolls };
}
