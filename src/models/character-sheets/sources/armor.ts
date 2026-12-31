import type { Armor } from "../../resources/equipment/armors/armor";
import type { CharacterSheet } from "../character-sheet";
import type { SheetCatalogue } from "../choices/resources";
import type { StatisticContribution } from "../contribution";
import type { registerProficiencies } from "../contributions/proficiencies";
import type { ApplyContribution } from "./collect";

//------------------------------------------------------------------------------
// Equipped Armor and Shields
//------------------------------------------------------------------------------

export function collectArmor(
  sheet: CharacterSheet,
  apply: ApplyContribution,
  catalogue?: SheetCatalogue,
) {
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
    apply(
      { formula: armorClassFormula(armor), operation: "set", target: "armor_class" },
      { id: item.id, kind: "equipment" },
    );
  }
  return shields;
}

//------------------------------------------------------------------------------
// Armor Class Formula
//------------------------------------------------------------------------------

function armorClassFormula(armor: Armor) {
  const terms = [String(armor.base_armor_class + armor.armor_class_modifier)];
  for (const ability of ["cha", "con", "dex", "int", "str", "wis"] as const) {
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
  shields: ReturnType<typeof collectArmor>,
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
