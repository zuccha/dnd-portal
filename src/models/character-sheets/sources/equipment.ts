import { initialUses } from "../benefits/initial-uses";
import { applyBenefits } from "../benefits/resolve";
import { resolveChoices } from "../choices/resolve";
import { equipment } from "../inventory";
import type { CharacterSheet } from "../character-sheet";
import type { SheetCatalogue } from "../choices/resources";
import type { collectArmor } from "./armor";
import type { ApplyContribution } from "./collect";

//------------------------------------------------------------------------------
// Carried Equipment Benefits
//------------------------------------------------------------------------------

export function collectEquipmentBenefits(
  sheet: CharacterSheet,
  armor: ReturnType<typeof collectArmor>,
  apply: ApplyContribution,
  catalogue?: SheetCatalogue,
) {
  const { containers, items } = sheet.inventory;
  const parents = new Map(items.map((item) => [item.id, item.container_id]));
  const stored = new Set(
    containers.filter((container) => !container.carried).map((container) => container.id),
  );
  const activations: ReturnType<typeof applyBenefits> = [];
  for (const item of items) {
    if (!item.quantity) continue;
    const resource = equipment(item.equipment_id, catalogue);
    if (!resource?.benefits?.length) continue;
    // Walk the saved hierarchy even if an intermediate container is missing from the catalogue.
    let parent = item.container_id;
    while (parent && parents.has(parent)) parent = parents.get(parent)!;
    if (parent && stored.has(parent)) continue;

    const scope = resolveChoices(
      resource.choices,
      item.choices ?? {},
      sheet.levels.length,
      catalogue,
      sheet.illumination,
      armor,
    );
    scope.formulas.set("$self.equipped", item.equipped);
    scope.formulas.set("$self.attuned", item.attuned);
    activations.push(
      ...applyBenefits(
        resource.benefits.map((benefit) => {
          const saved = item.initial_uses?.[benefit.id];
          if (saved === undefined || !benefit.uses || !initialUses(benefit.uses.maximum))
            return benefit;
          return { ...benefit, uses: { ...benefit.uses, maximum: String(saved) } };
        }),
        {
          grant_path: item.id,
          id: item.id,
          kind: "equipment",
        },
        apply,
        scope,
      ),
    );
  }
  return activations;
}
