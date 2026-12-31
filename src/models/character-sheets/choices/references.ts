import { equipmentReferences } from "../equipment-variables";
import { compileFormula } from "../formula";
import { illuminationReferences } from "../illumination";
import { enumValues, validField } from "./resolve";
import { choiceSchema } from "./schema";
import { explicitOptions, sourceReference } from "./sources";
import type { ResourceKind } from "../../types/resource-kind";
import type { Choice, ChoiceSource } from "./schema";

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
  for (const choice of choices)
    for (const c of choice.sources) {
      const key = sourceReference(choice, c);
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
    for (const source of choice.sources) {
      const key = sourceReference(choice, source);
      if (source.type === "explicit") {
        for (const o of source.options) refs[`${key}.${o.key}`] = "boolean";
        for (const f of source.fields)
          if (f.type === "number" && choice.count === 1) refs[`${key}:${f.key}`] = "number";
      } else if (source.type === "enum")
        for (const v of enumValues(source)) refs[`${key}.${v}`] = "boolean";
    }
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
    !previous.some(
      (parent) =>
        parent.id === requirement.choice_id &&
        explicitOptions(parent).some((o) => o.id === requirement.option_id),
    )
  )
    return false;
  if (!validChoiceCondition(c.condition, previous)) return false;
  const options = explicitOptions(c);
  if (new Set(options.map((o) => o.id)).size !== options.length) return false;
  const defaults = c.sources.flatMap((s) => (s.type === "resource" ? (s.default_ids ?? []) : []));
  if (defaults.length && defaults.length !== c.count) return false;
  const capacity = c.sources.reduce(
    (n, s) =>
      n +
      (s.type === "enum"
        ? new Set(enumValues(s)).size
        : s.type === "explicit"
          ? s.options.length
          : s.resource_ids.length || Infinity),
    0,
  );
  return c.count <= capacity && c.sources.every(validSource);
}

//------------------------------------------------------------------------------
// Validate Choice Source
//------------------------------------------------------------------------------

function validSource(c: ChoiceSource) {
  if (c.type === "enum") return true;
  if (c.type === "resource") {
    const defaults = c.default_ids ?? [];
    return (
      !defaults.length ||
      (new Set(defaults).size === defaults.length &&
        defaults.every((id) => !c.resource_ids.length || c.resource_ids.includes(id)))
    );
  }
  return (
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
      compileFormula(condition, {
        ...illuminationReferences,
        ...equipmentReferences,
        "@level": "number",
        ...choiceVariables(choices),
      }).type === "boolean"
    );
  } catch {
    return false;
  }
}
