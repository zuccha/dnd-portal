import { applyBenefits } from "../benefits/resolve";
import type { ActiveSourceCatalogue } from "../../catalogue/catalogue";
import type { CharacterSheet } from "../character-sheet";
import type { ApplyContribution } from "./collect";

//------------------------------------------------------------------------------
// Collect Species
//------------------------------------------------------------------------------

export function collectSpecies(
  sheet: CharacterSheet,
  apply: ApplyContribution,
  catalogue?: ActiveSourceCatalogue,
) {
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

  if (!species) return [];
  const origin = { id: species.id, kind: "species" } as const;
  apply({ formula: String(species.speed), operation: "set", target: "speed.walk" }, origin);
  return applyBenefits(species.benefits, origin, apply);
}
