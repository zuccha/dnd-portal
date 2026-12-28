import { grantedBenefits, listChoices, matchesOption } from "../benefits/list";
import { applyBenefits } from "../benefits/resolve";
import { bindFormula, resolveChoices } from "../choices/resolve";
import type { CharacterSheet } from "../character-sheet";
import type { SheetCatalogue } from "../choices/resources";
import type { ApplyContribution } from "./collect";

//------------------------------------------------------------------------------
// Collect Species
//------------------------------------------------------------------------------

export function collectSpecies(
  sheet: CharacterSheet,
  apply: ApplyContribution,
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
  apply({ formula: String(species.speed), operation: "set", target: "speed.walk" }, origin);
  const scope = resolveChoices(
    listChoices(species.benefits),
    sheet.species?.choices ?? {},
    sheet.levels.length,
    catalogue,
  );
  return {
    activatableBenefits: applyBenefits(
      grantedBenefits(species.benefits, scope.answers),
      origin,
      apply,
      scope,
    ),
    choices: scope.answers,
    speciesBenefits: species.benefits
      .flatMap((entry) =>
        entry.type === "benefit" && matchesOption(entry.value, scope.answers) ? [entry.value] : [],
      )
      .map((b) => ({
        minimum_level: b.minimum_level,
        requires_option: b.requires_option,
        condition: bindFormula(b.condition, scope),
        description: b.description,
        id: b.id,
        name: b.name,
      })),
  };
}
