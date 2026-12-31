import type { CharacterSheet } from "../character-sheet";
import type { SheetCatalogue } from "../choices/resources";
import type { StatisticContribution } from "../contribution";
import type { registerProficiencies } from "../contributions/proficiencies";

//------------------------------------------------------------------------------
// Equipped Shields
//------------------------------------------------------------------------------

export function collectShields(sheet: CharacterSheet, catalogue?: SheetCatalogue) {
  return sheet.inventory.items.flatMap((item) => {
    if (!item.equipped) return [];
    const armor = catalogue?.armor?.get(item.equipment_id);
    return armor?.type === "shield"
      ? [{ bonus: armor.armor_class_modifier, equipmentId: item.equipment_id, id: item.id }]
      : [];
  });
}

//------------------------------------------------------------------------------
// Shield Bonus
//------------------------------------------------------------------------------

export function shieldBonus(
  shields: ReturnType<typeof collectShields>,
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
