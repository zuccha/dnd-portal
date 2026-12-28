import { z } from "zod";
import { creatureAbilities, creatureAbilitySchema } from "../../types/creature-ability";
import { creatureSkills, creatureSkillSchema } from "../../types/creature-skill";
import { matchesOption } from "../benefits/list";
import { compileFormula } from "../formula";
import { matchesChoiceFilters, type SheetCatalogue } from "./resources";
import type { Answers, Choice, ChoiceField } from "./schema";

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
  formulas: Map<string, boolean | number>;
};

//------------------------------------------------------------------------------
// Enum Options
//------------------------------------------------------------------------------

export function enumValues(choice: Extract<Choice, { type: "enum" }>): readonly string[] {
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
  if (!source?.includes("#")) return source;
  return source.replace(/#[a-zA-Z_]\w*(?:[.:][a-zA-Z_]\w*)?/g, (key) => {
    const value = scope.formulas.get(key);
    return value === undefined ? key : `(${value})`;
  });
}

//------------------------------------------------------------------------------
// Choice Availability
//------------------------------------------------------------------------------

export function choiceConditionMet(
  condition: string | undefined,
  scope: ChoiceScope,
  level: number,
) {
  if (!condition) return true;
  try {
    return (
      compileFormula(bindFormula(condition, scope)!, { "@level": "number" }).evaluate({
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
) {
  const scope: ChoiceScope = { answers: [], bindings: new Map(), formulas: new Map() };
  for (const choice of choices) {
    const key = `#${choice.key}`;
    const selected =
      answers[choice.id] ?? (choice.type === "resource" ? choice.default_ids : undefined) ?? [];
    const valid = (id: string) => {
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
                  field.type !== "resource" ||
                  !catalogue ||
                  !!catalogue[field.kind].get(String(value))
                );
              }),
          );
      }
    };
    const status =
      !matchesOption({ group: choice.requires_option }, scope.answers) ||
      !choiceConditionMet(choice.condition, scope, level)
        ? "inactive"
        : selected.length > choice.count ||
            new Set(selected).size !== selected.length ||
            !selected.every(valid)
          ? "invalid"
          : selected.length < choice.count
            ? "incomplete"
            : "complete";
    scope.answers.push({ choice, selected, status });
    const ids = status === "complete" ? selected : [];
    if (choice.type === "explicit") {
      const options = choice.options.filter((o) => ids.includes(o.id));
      for (const option of choice.options)
        scope.formulas.set(`${key}.${option.key}`, ids.includes(option.id));
      scope.bindings.set(
        key,
        options.map((o) => ({ choice_id: choice.id, option_id: o.id, value: o.key })),
      );
      for (const field of choice.fields) {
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
      if (choice.type === "enum")
        for (const value of enumValues(choice))
          scope.formulas.set(`${key}.${value}`, ids.includes(value));
      scope.bindings.set(
        key,
        ids.map((id) => ({ choice_id: choice.id, option_id: id, value: id })),
      );
    }
  }
  return scope;
}
