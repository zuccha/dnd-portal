import type { ActiveSourceCatalogue } from "../../catalogue/catalogue";
import type { ResourceRelations } from "../../catalogue/resource-relations";
import type { ChoiceSource } from "./schema";

//------------------------------------------------------------------------------
// Sheet Catalogue
//------------------------------------------------------------------------------

export type SheetCatalogue = ActiveSourceCatalogue & {
  defense_ids?: Record<"condition_defenses" | "damage_defenses", string[]>;
} & Partial<Pick<ResourceRelations, "character_classes_and_spells">>;

//------------------------------------------------------------------------------
// Resource Eligibility
//------------------------------------------------------------------------------

export function matchesChoiceFilters(
  choice: Extract<ChoiceSource, { type: "resource" }>,
  id: string,
  catalogue: SheetCatalogue,
) {
  if (catalogue[choice.kind]?.get(id)?.is_abstract) return false;
  const filters = choice.filters;
  if (choice.kind === "feat" && filters?.categories?.length) {
    const feat = catalogue.feat.get(id);
    return !!feat && filters.categories.includes(feat.category);
  }
  if (!filters || choice.kind !== "spell") return true;
  const spell = catalogue.spell.get(id);
  if (!spell) return false;
  if (filters.levels?.length && !filters.levels.includes(spell.level)) return false;
  if (filters.schools?.length && !filters.schools.includes(spell.school)) return false;
  const classes = filters.class_ids;
  return (
    !classes?.length ||
    !!catalogue.character_classes_and_spells?.some(
      (row) => row.resource_2_id === id && classes.includes(row.resource_1_id),
    )
  );
}
