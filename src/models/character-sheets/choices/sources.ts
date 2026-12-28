import type { Choice, ChoiceSource } from "./schema";

//------------------------------------------------------------------------------
// Source Reference
//------------------------------------------------------------------------------

export function sourceReference(choice: Choice, source: ChoiceSource) {
  return source.key ? `#${choice.key}/${source.key}` : `#${choice.key}`;
}

//------------------------------------------------------------------------------
// Selection ID
//------------------------------------------------------------------------------

export function selectionId(source: ChoiceSource, id: string) {
  return source.key ? `${source.key}/${id}` : id;
}

//------------------------------------------------------------------------------
// Resolve Selection Source
//------------------------------------------------------------------------------

export function resolveSelection(choice: Choice, selection: string) {
  const slash = selection.indexOf("/");
  const key = slash < 0 ? undefined : selection.slice(0, slash);
  const source = choice.sources.find((s) => s.key === key);
  return source ? { id: selection.slice(slash + 1), source } : undefined;
}

//------------------------------------------------------------------------------
// Explicit Options
//------------------------------------------------------------------------------

export function explicitOptions(choice: Choice) {
  return choice.sources.flatMap((source) => (source.type === "explicit" ? source.options : []));
}
