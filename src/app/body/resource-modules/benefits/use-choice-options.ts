import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { translate } from "~/i18n/i18n-string";
import {
  useActiveSourceCatalogue,
  useActiveSourceReferenceResources,
  useActiveSourceRelations,
} from "~/models/catalogue/catalogue";
import { matchesChoiceFilters } from "~/models/character-sheets/choices/resources";
import type { ChoiceSource, ChoiceField } from "~/models/character-sheets/choices/schema";
import { resourceNameI18nContext } from "~/models/resources/resource";
import { useCreatureAbilityOptions } from "~/models/types/creature-ability";
import { useCreatureSkillOptions } from "~/models/types/creature-skill";

//------------------------------------------------------------------------------
// Choice Options
//------------------------------------------------------------------------------

export function useChoiceOptions() {
  const resources = useActiveSourceReferenceResources();
  const catalogue = useActiveSourceCatalogue();
  const spellLists = useActiveSourceRelations("character_classes_and_spells");
  const abilities = useCreatureAbilityOptions();
  const skills = useCreatureSkillOptions();
  const { lang, t } = useI18nLangContext(resourceNameI18nContext);
  return (
    choice: ChoiceSource | ChoiceField,
    restrict = true,
  ): { label: string; value: string }[] => {
    switch (choice.type) {
      case "explicit":
        return choice.options.map((o) => ({
          label: translate(o.name, lang, Object.values(o.name).find(Boolean) ?? o.key),
          value: o.id,
        }));
      case "number":
        return [];
      case "enum": {
        const allowed: readonly string[] = "values" in choice ? choice.values : [];
        return (choice.enum === "skill" ? skills : abilities).filter(
          (o) => !restrict || !allowed.length || allowed.includes(o.value),
        );
      }
      case "resource": {
        const allowed = "resource_ids" in choice ? choice.resource_ids : [];
        const lookup = { ...catalogue, character_classes_and_spells: spellLists };
        return resources
          .filter(
            (r) =>
              r.kind === choice.kind &&
              (!restrict || !allowed.length || allowed.includes(r.id)) &&
              (!("resource_ids" in choice) || matchesChoiceFilters(choice, r.id, lookup)),
          )
          .map((r) => ({ label: r.name[lang] || t("name.missing"), value: r.id }))
          .sort((a, b) => a.label.localeCompare(b.label, lang));
      }
    }
  };
}
