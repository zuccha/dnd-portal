import { useActiveSourceCatalogue } from "~/models/catalogue/catalogue";
import type { ResolvedChoice } from "~/models/character-sheets/choices/resolve";
import { interpolateChoices } from "~/models/character-sheets/choices/text";
import { useCreatureAbilityOptions } from "~/models/types/creature-ability";
import { useCreatureSkillOptions } from "~/models/types/creature-skill";

//------------------------------------------------------------------------------
// Choice Text
//------------------------------------------------------------------------------

export function useChoiceText(lang: string) {
  const catalogue = useActiveSourceCatalogue();
  const abilities = useCreatureAbilityOptions();
  const skills = useCreatureSkillOptions();
  return (
    text: string,
    answers: ResolvedChoice[],
    name: "name" | "display_name" = "display_name",
    preserveSelection?: string,
  ) =>
    interpolateChoices(text, {
      answers,
      enumLabel: (type, value) =>
        (type === "skill" ? skills : abilities).find((o) => o.value === value)?.label,
      lang,
      preserveSelection,
      resource: (kind, id) => {
        const resource = catalogue[kind].get(id);
        const label = resource?.[name]?.[lang] || resource?.name[lang];
        return label ? `[[${kind}:${id}:${label}]]` : undefined;
      },
    });
}
