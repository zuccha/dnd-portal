import { statistics } from "../statistics/definitions";
import { defaultContributions } from "../statistics/resolve";
import { collectBackground } from "./background";
import { collectEquipment } from "./equipment";
import { collectLevels } from "./levels";
import { collectSpecies } from "./species";
import type {
  CharacterSheet,
  ContributionWithTarget,
  DefenseContribution,
  ProficiencyContribution,
  TraitContribution,
} from "../character-sheet";
import type { SheetCatalogue } from "../choices/resources";
import type { ContributionOrigin } from "../contribution";
import type { SpellContribution } from "../contributions/spells";

//------------------------------------------------------------------------------
// Apply Contribution
//------------------------------------------------------------------------------

export type ApplyContribution = (entry: ContributionWithTarget, origin: ContributionOrigin) => void;

//------------------------------------------------------------------------------
// Collect Contributions
//------------------------------------------------------------------------------

export function collectContributions(sheet: CharacterSheet, catalogue?: SheetCatalogue) {
  const groups = defaultContributions();
  const spells: (SpellContribution & { origin: ContributionOrigin })[] = [];
  const defenses: (DefenseContribution & { origin: ContributionOrigin })[] = [];
  const proficiencies: (ProficiencyContribution & { origin: ContributionOrigin })[] = [];
  const traits: (TraitContribution & { origin: ContributionOrigin })[] = [];

  function apply(entry: ContributionWithTarget, origin: ContributionOrigin) {
    if (!("value" in entry)) {
      const { target, ...definition } = entry;
      groups[statistics[target].variable]!.push({ ...definition, origin });
    } else if (entry.target === "damage_defenses" || entry.target === "condition_defenses") {
      defenses.push({ ...entry, origin });
    } else if (entry.target === "spells") {
      spells.push({ ...entry, origin });
    } else if (entry.operation === "set") {
      traits.push({ ...entry, origin });
    } else {
      proficiencies.push({ ...entry, origin });
    }
  }

  for (const entry of sheet.base) apply(entry, { kind: "base" });

  const species = collectSpecies(sheet, apply, catalogue);
  collectBackground(sheet, apply, catalogue);
  const { classes, classNotes } = collectLevels(sheet, apply, catalogue);
  collectEquipment(sheet, apply);
  for (const { description: _description, id, ...entry } of sheet.custom) {
    apply(entry, { id, kind: "custom" });
  }

  return { ...species, classes, classNotes, defenses, groups, proficiencies, spells, traits };
}
