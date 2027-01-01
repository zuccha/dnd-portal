import { z } from "zod";
import { creatureAbilities, creatureAbilitySchema } from "../../types/creature-ability";
import { creatureSkills, creatureSkillSchema } from "../../types/creature-skill";
import { matchesOption } from "../benefits/list";
import { equipmentReferences, equipmentValues } from "../equipment-variables";
import { compileFormula } from "../formula";
import { illuminationReferences, illuminationValues, type Illumination } from "../illumination";
import { matchesChoiceFilters, type SheetCatalogue } from "./resources";
import { sourceReference, selectionId, resolveSelection } from "./sources";
import type { Counter } from "../benefit";
import type { collectArmor } from "../sources/armor";
import type { Answers, Choice, ChoiceField, ChoiceSource } from "./schema";

//------------------------------------------------------------------------------
// Resolved Choice
//------------------------------------------------------------------------------

export type ResolvedChoice = {
  choice: Choice;
  selected: string[];
  status: "complete" | "invalid" | "incomplete" | "inactive";
};

//------------------------------------------------------------------------------
// Choice Scope
//------------------------------------------------------------------------------

export type ChoiceScope = {
  answers: ResolvedChoice[];
  bindings: Map<string, { choice_id: string; option_id: string; value: string }[]>;
  counters?: Map<string, Counter>;
  formulas: Map<string, boolean | number | string>;
};

//------------------------------------------------------------------------------
// Enum Options
//------------------------------------------------------------------------------

export function enumValues(choice: Extract<ChoiceSource, { type: "enum" }>): readonly string[] {
  return choice.values.length
    ? choice.values
    : choice.enum === "skill"
      ? creatureSkills
      : creatureAbilities;
}

//------------------------------------------------------------------------------
// Field Validation
//------------------------------------------------------------------------------

export function validField(field: ChoiceField, value: unknown) {
  switch (field.type) {
    case "resource":
      return z.uuid().safeParse(value).success;
    case "enum":
      return (field.enum === "skill" ? creatureSkillSchema : creatureAbilitySchema).safeParse(value)
        .success;
    case "number":
      return typeof value === "number" && Number.isFinite(value);
  }
}

//------------------------------------------------------------------------------
// Resolve Choice Formulas
//------------------------------------------------------------------------------

export function bindFormula(source: string | undefined, scope: ChoiceScope) {
  if (!source) return source;
  return source.replace(
    /\bremaining\(\s*(["'])([a-zA-Z_]\w*)\1\s*\)|\$self\.\w+|#[a-zA-Z_]\w*(?:\/[a-zA-Z_]\w*)?(?:[.:][a-zA-Z_]\w*)?/g,
    (key, _quote, counter) => {
      const value = scope.formulas.get(counter ? `remaining("${counter}")` : key);
      return value === undefined ? key : `(${value})`;
    },
  );
}

//------------------------------------------------------------------------------
// Choice Availability
//------------------------------------------------------------------------------

export function choiceConditionMet(
  condition: string | undefined,
  scope: ChoiceScope,
  level: number,
  illumination: Illumination = null,
  armor?: ReturnType<typeof collectArmor>,
) {
  if (!condition) return true;
  try {
    return (
      compileFormula(bindFormula(condition, scope)!, {
        ...illuminationReferences,
        ...equipmentReferences,
        "@level": "number",
      }).evaluate({
        ...illuminationValues(illumination),
        ...equipmentValues(armor),
        "@level": level,
      }) === true
    );
  } catch {
    return false;
  }
}

//------------------------------------------------------------------------------
// Resolve Choices in Declaration Order
//------------------------------------------------------------------------------

export function resolveChoices(
  choices: Choice[],
  answers: Answers,
  level: number,
  catalogue?: SheetCatalogue,
  illumination: Illumination = null,
  armor?: ReturnType<typeof collectArmor>,
) {
  const scope: ChoiceScope = { answers: [], bindings: new Map(), formulas: new Map() };
  for (const choice of choices) {
    const selected =
      answers[choice.id] ??
      choice.sources.flatMap((source) =>
        source.type === "resource"
          ? (source.default_ids?.map((id) => selectionId(source, id)) ?? [])
          : [],
      );
    const selections = selected.map((id) => resolveSelection(choice, id));
    const valid = selections.every(
      (entry) => entry && validSelection(entry.source, entry.id, catalogue),
    );
    const status =
      !matchesOption({ group: choice.requires_option }, scope.answers) ||
      !choiceConditionMet(choice.condition, scope, level, illumination, armor)
        ? "inactive"
        : selected.length > choice.count || new Set(selected).size !== selected.length || !valid
          ? "invalid"
          : selected.length < choice.count
            ? "incomplete"
            : "complete";
    scope.answers.push({ choice, selected, status });

    for (const source of choice.sources) {
      const ids =
        status === "complete"
          ? selections.flatMap((entry) => (entry?.source === source ? [entry.id] : []))
          : [];
      const key = sourceReference(choice, source);
      if (source.type === "explicit") {
        const options = source.options.filter((o) => ids.includes(o.id));
        for (const option of source.options)
          scope.formulas.set(`${key}.${option.key}`, ids.includes(option.id));
        scope.bindings.set(
          key,
          options.map((o) => ({ choice_id: choice.id, option_id: o.id, value: o.key })),
        );
        for (const field of source.fields) {
          const path = `${key}:${field.key}`;
          if (field.type === "number") {
            const value = options[0]?.values[field.key];
            if (choice.count === 1 && typeof value === "number") scope.formulas.set(path, value);
          } else
            scope.bindings.set(
              path,
              options.map((o) => ({
                choice_id: choice.id,
                option_id: o.id,
                value: String(o.values[field.key]),
              })),
            );
        }
      } else {
        if (source.type === "enum")
          for (const value of enumValues(source))
            scope.formulas.set(`${key}.${value}`, ids.includes(value));
        scope.bindings.set(
          key,
          ids.map((id) => ({ choice_id: choice.id, option_id: id, value: id })),
        );
      }
    }
  }
  return scope;
}

//------------------------------------------------------------------------------
// Validate Selection
//------------------------------------------------------------------------------

function validSelection(choice: ChoiceSource, id: string, catalogue?: SheetCatalogue) {
  switch (choice.type) {
    case "enum":
      return enumValues(choice).includes(id);
    case "resource":
      return (
        (!choice.resource_ids.length || choice.resource_ids.includes(id)) &&
        !!catalogue?.[choice.kind].get(id) &&
        matchesChoiceFilters(choice, id, catalogue)
      );
    case "explicit":
      return choice.options.some(
        (o) =>
          o.id === id &&
          choice.fields.every((field) => {
            const value = o.values[field.key];
            if (!validField(field, value)) return false;
            return (
              field.type !== "resource" || !catalogue || !!catalogue[field.kind].get(String(value))
            );
          }),
      );
  }
}
