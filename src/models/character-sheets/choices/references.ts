import { compileFormula } from "../formula";
import { enumValues, validField } from "./resolve";
import { choiceSchema } from "./schema";
import type { ResourceKind } from "../../types/resource-kind";
import type { Choice } from "./schema";

//------------------------------------------------------------------------------
// Resource Targets
//------------------------------------------------------------------------------

export const resourceTargets = {
  "condition_defenses": "creature_condition",
  "damage_defenses": "damage_type",
  "feats": "feat",
  "proficiencies.armor_ids": "armor",
  "proficiencies.language_ids": "language",
  "proficiencies.tool_ids": "tool",
  "proficiencies.weapon_ids": "weapon",
} as const;

//------------------------------------------------------------------------------
// Compatible Choice References
//------------------------------------------------------------------------------

export function choiceReferences(
  choices: Choice[],
  type: "resource" | "enum",
  kind: ResourceKind | "skill" | "ability",
) {
  const refs: string[] = [];
  for (const c of choices) {
    const key = `#${c.key}`;
    if (c.type === "explicit") {
      for (const f of c.fields)
        if (f.type === type && (f.type === "resource" ? f.kind : f.enum) === kind)
          refs.push(`${key}:${f.key}`);
    } else if (c.type === type && (c.type === "resource" ? c.kind : c.enum) === kind)
      refs.push(key);
  }
  return refs;
}

//------------------------------------------------------------------------------
// Choice Variables
//------------------------------------------------------------------------------

export function choiceVariables(choices: Choice[]) {
  const refs: Record<string, "boolean" | "number"> = {};
  for (const choice of choices) {
    const key = `#${choice.key}`;
    if (choice.type === "explicit") {
      for (const o of choice.options) refs[`${key}.${o.key}`] = "boolean";
      for (const f of choice.fields)
        if (f.type === "number" && choice.count === 1) refs[`${key}:${f.key}`] = "number";
    } else if (choice.type === "enum")
      for (const v of enumValues(choice)) refs[`${key}.${v}`] = "boolean";
  }
  return refs;
}

//------------------------------------------------------------------------------
// Choice Validation
//------------------------------------------------------------------------------

export function validChoice(c: Choice, previous: Choice[]) {
  if (
    !choiceSchema.safeParse(c).success ||
    previous.some((p) => p.key === c.key || p.id === c.id) ||
    !Object.values(c.name).some((n) => n?.trim())
  )
    return false;
  const requirement = c.requires_option;
  if (
    requirement &&
    (c.type === "explicit" ||
      !previous.some(
        (parent) =>
          parent.type === "explicit" &&
          parent.id === requirement.choice_id &&
          parent.options.some((o) => o.id === requirement.option_id),
      ))
  )
    return false;
  if (!validChoiceCondition(c.condition, previous)) return false;
  if (c.type === "enum") return c.count <= new Set(enumValues(c)).size;
  if (c.type === "resource") {
    const defaults = c.default_ids ?? [];
    return (
      (!c.resource_ids.length || c.count <= new Set(c.resource_ids).size) &&
      (!defaults.length ||
        (defaults.length === c.count &&
          new Set(defaults).size === c.count &&
          defaults.every((id) => !c.resource_ids.length || c.resource_ids.includes(id))))
    );
  }
  return (
    c.count <= c.options.length &&
    new Set(c.fields.map((f) => f.key)).size === c.fields.length &&
    new Set(c.options.map((o) => o.key)).size === c.options.length &&
    new Set(c.options.map((o) => o.id)).size === c.options.length &&
    c.options.every(
      (o) =>
        Object.values(o.name).some((n) => n?.trim()) &&
        c.fields.every((f) => validField(f, o.values[f.key])),
    )
  );
}

//------------------------------------------------------------------------------
// Choice Condition Validation
//------------------------------------------------------------------------------

export function validChoiceCondition(condition: string | undefined, choices: Choice[]) {
  if (condition === undefined) return true;
  try {
    return (
      compileFormula(condition, { "@level": "number", ...choiceVariables(choices) }).type ===
      "boolean"
    );
  } catch {
    return false;
  }
}
