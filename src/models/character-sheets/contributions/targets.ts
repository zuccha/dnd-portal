import {
  contributionWithTargetSchema,
  characterDefenseSchema,
  type ContributionWithTarget,
} from "../character-sheet";
import { rollOperationSchema } from "../contribution";
import { characterStatisticSchema, statistics } from "../statistics/definitions";

//------------------------------------------------------------------------------
// Value Targets
//------------------------------------------------------------------------------

type ValueContribution = Extract<ContributionWithTarget, { value: string }>;

//------------------------------------------------------------------------------
// Initial Values
//------------------------------------------------------------------------------

// Empty resource IDs are editor drafts, never valid persisted values.
const initialValues = {
  "alignment": { operation: "set", target: "alignment", value: "true_neutral" },
  "condition_defenses": { operation: "resistance", target: "condition_defenses", value: "" },
  "damage_defenses": { operation: "resistance", target: "damage_defenses", value: "" },
  "proficiencies.armor_ids": { operation: "grant", target: "proficiencies.armor_ids", value: "" },
  "proficiencies.armor_types": {
    operation: "grant",
    target: "proficiencies.armor_types",
    value: "light",
  },
  "proficiencies.language_ids": {
    operation: "grant",
    target: "proficiencies.language_ids",
    value: "",
  },
  "proficiencies.tool_ids": { operation: "grant", target: "proficiencies.tool_ids", value: "" },
  "proficiencies.weapon_ids": { operation: "grant", target: "proficiencies.weapon_ids", value: "" },
  "proficiencies.weapon_types": {
    operation: "grant",
    target: "proficiencies.weapon_types",
    value: "simple",
  },
  "size": { operation: "set", target: "size", value: "medium" },
} satisfies { [K in ValueContribution["target"]]: Extract<ValueContribution, { target: K }> };

//------------------------------------------------------------------------------
// Contribution Targets
//------------------------------------------------------------------------------

export const contributionTargets = [
  ...characterStatisticSchema.options,
  ...(Object.keys(initialValues) as ValueContribution["target"][]),
];

//------------------------------------------------------------------------------
// Value Target
//------------------------------------------------------------------------------

function isValueTarget(
  target: ContributionWithTarget["target"],
): target is ValueContribution["target"] {
  return Object.hasOwn(initialValues, target);
}
//------------------------------------------------------------------------------
// Allowed Operations
//------------------------------------------------------------------------------

export function operationsFor(target: ContributionWithTarget["target"]): string[] {
  if (isValueTarget(target)) {
    switch (initialValues[target].operation) {
      case "set":
        return ["set"];
      case "resistance":
        return [...characterDefenseSchema.options, "revoke"];
      case "grant":
        return ["grant", "revoke"];
    }
  }
  return [
    "set",
    "alternative",
    "override",
    "add",
    ...(statistics[target].roll ? rollOperationSchema.options : []),
  ];
}

//------------------------------------------------------------------------------
// Change Contribution Target
//------------------------------------------------------------------------------

export function withTarget(
  entry: ContributionWithTarget,
  target: ContributionWithTarget["target"],
): ContributionWithTarget {
  const { condition } = entry;
  if (target === entry.target) return entry;
  if (isValueTarget(target)) return { ...initialValues[target], condition };
  if (!("value" in entry) && operationsFor(target).includes(entry.operation))
    return { ...entry, target };
  return { condition, formula: "0", operation: "add", target };
}

//------------------------------------------------------------------------------
// Change Contribution Operation
//------------------------------------------------------------------------------

export function withOperation(
  entry: ContributionWithTarget,
  operation: string,
): ContributionWithTarget {
  if (entry.operation === operation) return entry;
  if ("value" in entry) {
    if (entry.operation === "set") return entry;
    if (entry.target === "condition_defenses" || entry.target === "damage_defenses")
      return {
        ...entry,
        operation: operation === "revoke" ? operation : characterDefenseSchema.parse(operation),
      };
    return operation === "grant" || operation === "revoke" ? { ...entry, operation } : entry;
  }
  const { condition, target } = entry;
  switch (operation) {
    case "advantage":
    case "disadvantage":
      return { condition, operation, target };
    case "add_dice":
    case "subtract_dice": {
      const formula =
        entry.operation === "add_dice" || entry.operation === "subtract_dice"
          ? entry.formula
          : "1d4";
      return { condition, formula, operation, target };
    }
    case "add":
    case "set":
    case "alternative":
    case "override": {
      const formula =
        "formula" in entry && !rollOperationSchema.safeParse(entry.operation).success
          ? entry.formula.trim() || "0"
          : "0";
      return contributionWithTargetSchema.parse({
        condition: condition?.trim() || undefined,
        formula,
        operation,
        target,
      });
    }
    default:
      return entry;
  }
}
