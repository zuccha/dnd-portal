import { applyBenefits } from "../benefits/resolve";
import { bindFormula, resolveChoices } from "../choices/resolve";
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
  apply({ formula: String(species.speed), operation: "set", target: "speed.walk" }, origin);
  const scope = resolveChoices(
    species.choices ?? [],
    sheet.species?.choices ?? {},
    sheet.levels.length,
    catalogue,
  );
  return {
    activatableBenefits: applyBenefits(species.benefits, origin, apply, scope),
    choices: scope.answers,
    speciesBenefits: species.benefits.map((b) => ({
      condition: bindFormula(b.condition, scope),
      description: b.description,
      id: b.id,
      name: b.name,
    })),
  };
}
