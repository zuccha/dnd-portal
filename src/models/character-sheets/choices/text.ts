import { resolveSelection } from "./sources";
import type { ResourceKind } from "../../types/resource-kind";
import type { ResolvedChoice } from "./resolve";
import type { ChoiceSource } from "./schema";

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
// Choice Reference Pattern
//------------------------------------------------------------------------------

export const choiceReferencePattern =
  /\[\[#([a-zA-Z_]\w*)(?:\/([a-zA-Z_]\w*|\*))?(?::([a-zA-Z_]\w*))?(?:\|((?:\[\[[^\]]*\]\]|(?!\[\[|\]\])[\s\S])*))?\]\]/g;

//------------------------------------------------------------------------------
// Interpolate Localized Choice Text
//------------------------------------------------------------------------------

export function interpolateChoices(text: string, context?: ChoiceTextContext) {
  return text.replace(
    choiceReferencePattern,
    (_, key: string, sourceKey: string | undefined, field: string | undefined, fallback = "") => {
      if (!context) return fallback;
      const answer = context.answers.find((a) => a.choice.key === key && a.status === "complete");
      if (!answer) return fallback;
      const reference = sourceKey ? `${key}/${sourceKey}` : key;
      const labels = answer.selected.flatMap((selection) => {
        const entry = resolveSelection(answer.choice, selection);
        if (!entry || (sourceKey !== "*" && entry.source.key !== sourceKey)) return [];
        return [formatSelection(entry.source, entry.id, field, context)];
      });
      if (!labels.length || !labels.every(Boolean)) return fallback;
      if (!field && (context.preserveSelection === reference || context.preserveSelection === "*"))
        return `[[#${reference}]]`;
      return new Intl.ListFormat(context.lang).format(labels as string[]);
    },
  );
}

//------------------------------------------------------------------------------
// Format Selection
//------------------------------------------------------------------------------

function formatSelection(
  choice: ChoiceSource,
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
