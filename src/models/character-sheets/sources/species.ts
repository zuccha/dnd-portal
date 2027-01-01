import { bindCounters } from "../benefits/counters";
import { applyBenefits, resolvedBenefits } from "../benefits/resolve";
import { resolveChoices } from "../choices/resolve";
import type { CharacterSheet } from "../character-sheet";
import type { SheetCatalogue } from "../choices/resources";
import type { collectArmor } from "./armor";
import type { ApplyContribution } from "./collect";

//------------------------------------------------------------------------------
// Collect Species
//------------------------------------------------------------------------------

export function collectSpecies(
  sheet: CharacterSheet,
  apply: ApplyContribution,
  armor: ReturnType<typeof collectArmor>,
  catalogue?: SheetCatalogue,
) {
  const id = sheet.species?.id;
  const species = id ? catalogue?.species.get(id) : undefined;
  const sizes = species?.sizes;
  let size = sheet.species?.size ?? null;
  if (sizes?.length === 1) size = sizes[0]!;
  else if (sizes && size && !sizes.includes(size)) size = null;

  if (size && id) {
    apply({ operation: "set", target: "size", value: size }, { id, kind: "species" });
  }

  if (!species) return { activatableBenefits: [], choices: [], speciesBenefits: [] };
  const origin = { id: species.id, kind: "species" } as const;
  apply({ formula: String(species.speed), operation: "set_base", target: "speed.walk" }, origin);
  const scope = resolveChoices(
    species.choices,
    sheet.species?.choices ?? {},
    sheet.levels.length,
    catalogue,
    sheet.illumination,
    armor,
  );
  bindCounters(scope, species.counters, sheet.spent_uses);
  return {
    activatableBenefits: applyBenefits(species.benefits, origin, apply, scope),
    choices: scope.answers,
    speciesBenefits: resolvedBenefits(species.benefits, scope),
  };
}
