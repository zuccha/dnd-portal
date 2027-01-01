import type { ActiveSourceCatalogue } from "../../catalogue/catalogue";
import type { CharacterSheet } from "../character-sheet";
import type { ApplyContribution } from "./collect";
//------------------------------------------------------------------------------
// Computed Character Class
//------------------------------------------------------------------------------

export type ComputedCharacterClass = {
  class_id: string;
  level: number;
  subclass_id: string | null;
};

//------------------------------------------------------------------------------
// Collect Levels
//------------------------------------------------------------------------------

export function collectLevels(
  sheet: CharacterSheet,
  apply: ApplyContribution,
  catalogue?: ActiveSourceCatalogue,
) {
  const classes = new Map<string, ComputedCharacterClass>();
  for (const [index, { class_id, hit_points, subclass_id }] of sheet.levels.entries()) {
    const previous = classes.get(class_id);
    classes.set(class_id, {
      class_id,
      level: (previous?.level ?? 0) + 1,
      subclass_id: subclass_id ?? previous?.subclass_id ?? null,
    });
    apply(
      {
        target: "hit_points.maximum",
        formula: `max(1, ${hit_points} + @con_mod)`,
        operation: "add",
      },
      { class_id, kind: "level", level: index + 1 },
    );
  }

  collectClassProficiencies(sheet, apply, catalogue);
  return [...classes.values()];
}
//------------------------------------------------------------------------------
// Collect Class Proficiencies
//------------------------------------------------------------------------------

function collectClassProficiencies(
  sheet: CharacterSheet,
  apply: ApplyContribution,
  catalogue?: ActiveSourceCatalogue,
) {
  const first = sheet.levels[0];
  const initial = first && catalogue?.character_class.get(first.class_id);
  const classOrigin = initial && { class_id: initial.id, kind: "level" as const, level: 1 };
  if (initial && classOrigin) {
    for (const value of initial.armor_proficiencies) {
      apply(
        {
          operation: "grant",
          target: "proficiencies.armor_types",
          value,
        },
        classOrigin,
      );
    }
    for (const value of initial.weapon_proficiencies) {
      apply(
        {
          operation: "grant",
          target: "proficiencies.weapon_types",
          value,
        },
        classOrigin,
      );
    }
    for (const value of initial.tool_proficiency_ids) {
      apply(
        {
          operation: "grant",
          target: "proficiencies.tool_ids",
          value,
        },
        classOrigin,
      );
    }
    for (const value of initial.armor_proficiency_ids)
      apply({ operation: "grant", target: "proficiencies.armor_ids", value }, classOrigin);
    for (const value of initial.weapon_proficiency_ids)
      apply({ operation: "grant", target: "proficiencies.weapon_ids", value }, classOrigin);
    for (const value of initial.weapon_proficiency_filters)
      apply({ operation: "grant", target: "proficiencies.weapon_filter", value }, classOrigin);
  }
}
