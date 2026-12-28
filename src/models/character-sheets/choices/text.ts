import type { ResourceKind } from "../../types/resource-kind";
import type { ResolvedChoice } from "./resolve";

//------------------------------------------------------------------------------
// Choice Text Context
//------------------------------------------------------------------------------

type ChoiceTextContext = {
  answers: ResolvedChoice[];
  lang: string;
  preserveSelection?: string;
  resource: (kind: ResourceKind, id: string) => string | undefined;
  enumLabel: (type: "skill" | "ability", value: string) => string | undefined;
};

//------------------------------------------------------------------------------
// Interpolate Localized Choice Text
//------------------------------------------------------------------------------

export function interpolateChoices(text: string, context?: ChoiceTextContext) {
  return text.replace(
    /\[\[#([a-zA-Z_]\w*)(?::([a-zA-Z_]\w*))?(?:\|((?:\[\[[^\]]*\]\]|(?!\[\[|\]\])[\s\S])*))?\]\]/g,
    (_, key: string, field: string | undefined, fallback = "") => {
      if (!context) return fallback;
      const answer = context.answers.find((a) => a.choice.key === key && a.status === "complete");
      if (!answer) return fallback;
      if (!field && (context.preserveSelection === key || context.preserveSelection === "*"))
        return `[[#${key}]]`;
      const labels = answer.selected.map((id) =>
        formatSelection(answer.choice, id, field, context),
      );
      return labels.length && labels.every(Boolean)
        ? new Intl.ListFormat(context.lang).format(labels as string[])
        : fallback;
    },
  );
}

//------------------------------------------------------------------------------
// Format Selection
//------------------------------------------------------------------------------

function formatSelection(
  choice: ResolvedChoice["choice"],
  id: string,
  field: string | undefined,
  context: ChoiceTextContext,
) {
  if (choice.type !== "explicit") {
    if (field) return;
    return choice.type === "resource"
      ? context.resource(choice.kind, id)
      : context.enumLabel(choice.enum, id);
  }
  const option = choice.options.find((o) => o.id === id);
  if (!option) return;
  if (!field) return option.name[context.lang] || Object.values(option.name).find(Boolean);
  const definition = choice.fields.find((f) => f.key === field);
  const value = option.values[field];
  if (!definition || value === undefined) return;
  switch (definition.type) {
    case "resource":
      return context.resource(definition.kind, String(value));
    case "enum":
      return context.enumLabel(definition.enum, String(value));
    case "number":
      return new Intl.NumberFormat(context.lang).format(Number(value));
  }
}
