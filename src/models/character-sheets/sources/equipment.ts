import type { CharacterSheet } from "../character-sheet";
import type { ApplyContribution } from "./collect";
//------------------------------------------------------------------------------
// Shield Bonus
//------------------------------------------------------------------------------

export const shieldBonus = 2;

//------------------------------------------------------------------------------
// Collect Equipment
//------------------------------------------------------------------------------

export function collectEquipment(sheet: CharacterSheet, apply: ApplyContribution) {
  if (sheet.shield_equipped)
    apply(
      { formula: String(shieldBonus), operation: "add", target: "armor_class" },
      { id: "shield", kind: "equipment" },
    );
}
