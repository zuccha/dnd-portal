import { bindCounters } from "../benefits/counters";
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
  const scopes = new Map<string, ReturnType<typeof resolveChoices>>();
  for (const item of items) {
    const resource = equipment(item.equipment_id, catalogue);
    if (!resource?.benefits?.length) continue;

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
    bindCounters(scope, resource.counters, sheet.spent_uses, item.id, item.initial_uses);
    // Stored items still need their own choices for the inventory description.
    scopes.set(item.id, scope);
    if (!item.quantity) continue;
    let parent = item.container_id;
    while (parent && parents.has(parent)) parent = parents.get(parent)!;
    if (parent && stored.has(parent)) continue;

    // A zero initial maximum means absent, not spent. Spent copies must still recharge.
    const benefits = resource.benefits.filter(
      ({ counter_ids }) =>
        !counter_ids?.length || counter_ids.some((id) => scope.counters?.get(id)?.maximum !== "0"),
    );
    activations.push(
      ...applyBenefits(
        benefits,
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
  return { activations, scopes };
}
