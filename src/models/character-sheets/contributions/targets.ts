import { benefitContributionSchema, type BenefitContribution } from "../benefit";
import { sizeSteps } from "../character-sheet";
import { characterDefenseSchema, type ContributionWithTarget } from "../character-sheet";
import { rollOperationSchema } from "../contribution";
import { characterStatisticSchema, statistics } from "../statistics/definitions";
import { standardCurrencies } from "./currencies";
import { standardEquipmentSlots } from "./equipment-slots";

//------------------------------------------------------------------------------
// Value Targets
//------------------------------------------------------------------------------

type ValueContribution =
  | Extract<
      ContributionWithTarget,
      { target: "proficiencies.armor_text" | "proficiencies.weapon_text" }
    >
  | Exclude<
      Extract<ContributionWithTarget, { value: string }>,
      { target: "currencies" | "equipment_slots" }
    >;

//------------------------------------------------------------------------------
// Initial Values
//------------------------------------------------------------------------------

// Empty resource IDs are editor drafts, never valid persisted values.
const initialValues = {
  "alignment": { operation: "set", target: "alignment", value: "true_neutral" },
  "carrying_capacity.size": { operation: "set", target: "carrying_capacity.size", value: "@size" },
  "condition_defenses": { operation: "resistance", target: "condition_defenses", value: "" },
  "damage_defenses": { operation: "resistance", target: "damage_defenses", value: "" },
  "feats": { operation: "grant", target: "feats", value: "" },
  "proficiencies.armor_ids": { operation: "grant", target: "proficiencies.armor_ids", value: "" },
  "proficiencies.armor_text": { operation: "grant", target: "proficiencies.armor_text", value: {} },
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
  "proficiencies.weapon_text": {
    operation: "grant",
    target: "proficiencies.weapon_text",
    value: {},
  },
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
  "currencies" as const,
  "equipment_slots" as const,
  "spells" as const,
  ...characterStatisticSchema.options,
  ...(Object.keys(initialValues) as ValueContribution["target"][]),
];

//------------------------------------------------------------------------------
// Value Target
//------------------------------------------------------------------------------

function isValueTarget(
  target: BenefitContribution["target"],
): target is ValueContribution["target"] {
  return Object.hasOwn(initialValues, target);
}
//------------------------------------------------------------------------------
// Allowed Operations
//------------------------------------------------------------------------------

export function operationsFor(target: BenefitContribution["target"]): string[] {
  if (target === "size" || target === "carrying_capacity.size")
    return ["set", "increase", "decrease"];
  if (target === "currencies" || target === "equipment_slots") return ["grant", "alter", "revoke"];
  if (target === "spells" || target === "feats") return ["grant"];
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
    ...((
      target.includes("#")
        ? /\.(modifier|save)$/.test(target)
        : statistics[characterStatisticSchema.parse(target)].roll
    )
      ? rollOperationSchema.options
      : []),
  ];
}

//------------------------------------------------------------------------------
// Change Contribution Target
//------------------------------------------------------------------------------

export function withTarget(
  entry: BenefitContribution,
  target: BenefitContribution["target"],
): BenefitContribution {
  const { circumstance, condition } = entry;
  if (target === entry.target) return entry;
  if (target === "equipment_slots")
    return {
      circumstance,
      condition,
      operation: "alter",
      target,
      value: standardEquipmentSlots[0]!,
    };
  if (target === "currencies")
    return { circumstance, condition, operation: "alter", target, value: standardCurrencies[0]! };
  if (target === "spells")
    return {
      circumstance,
      condition,
      operation: "grant",
      target,
      value: { ability: "intelligence", spell_id: "" },
    };
  if (isValueTarget(target)) return { ...initialValues[target], circumstance, condition };
  if (!("value" in entry) && operationsFor(target).includes(entry.operation))
    return benefitContributionSchema.parse({ ...entry, target });
  return { circumstance, condition, formula: "0", operation: "add", target };
}

//------------------------------------------------------------------------------
// Change Contribution Operation
//------------------------------------------------------------------------------

export function withOperation(entry: BenefitContribution, operation: string): BenefitContribution {
  if (entry.operation === operation || entry.target === "spells") return entry;
  if (entry.target === "size" || entry.target === "carrying_capacity.size") {
    const { target, condition, circumstance } = entry;
    if (operation === "increase" || operation === "decrease")
      return {
        circumstance,
        condition,
        operation,
        target,
        value: entry.operation === "set" ? "1" : entry.value,
      };
    return { ...initialValues[target], circumstance, condition };
  }
  if (entry.target === "equipment_slots") {
    if (entry.operation !== "revoke")
      return operation === "revoke"
        ? { ...entry, operation: "revoke", value: entry.value.id }
        : { ...entry, operation: operation === "alter" ? "alter" : "grant" };
    const id = entry.value;
    return {
      ...entry,
      operation: operation === "alter" ? "alter" : "grant",
      value: standardEquipmentSlots.find((s) => s.id === id) ?? { id, name: { en: id, it: id } },
    };
  }
  if (entry.target === "currencies") {
    if (entry.operation !== "revoke")
      return operation === "revoke"
        ? { ...entry, operation: "revoke", value: entry.value.id }
        : { ...entry, operation: operation === "alter" ? "alter" : "grant" };
    const id = entry.value;
    return {
      ...entry,
      operation: operation === "alter" ? "alter" : "grant",
      value: standardCurrencies.find((c) => c.id === id) ?? {
        ...standardCurrencies[0]!,
        id,
        name: {},
        abbreviation: {},
      },
    };
  }
  if ("value" in entry) {
    if (entry.operation === "set") return entry;
    if (entry.target === "condition_defenses" || entry.target === "damage_defenses")
      return {
        ...entry,
        operation: operation === "revoke" ? operation : characterDefenseSchema.parse(operation),
      };
    return operation === "grant" || operation === "revoke"
      ? ({ ...entry, operation } as BenefitContribution)
      : entry;
  }
  const { circumstance, condition, target } = entry;
  switch (operation) {
    case "advantage":
    case "disadvantage":
      return benefitContributionSchema.parse({ circumstance, condition, operation, target });
    case "add_dice":
    case "subtract_dice": {
      const formula =
        entry.operation === "add_dice" || entry.operation === "subtract_dice"
          ? entry.formula
          : "1d4";
      return benefitContributionSchema.parse({
        circumstance,
        condition,
        formula,
        operation,
        target,
      });
    }
    case "add":
    case "set":
    case "alternative":
    case "override": {
      const formula =
        "formula" in entry && !rollOperationSchema.safeParse(entry.operation).success
          ? entry.formula.trim() || "0"
          : "0";
      return benefitContributionSchema.parse({
        circumstance,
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

//------------------------------------------------------------------------------
// Size Contribution Options
//------------------------------------------------------------------------------

export function sizeContributionOptions(
  entry: Extract<BenefitContribution, { target: "size" | "carrying_capacity.size" }>,
  sizes: readonly { label: string; value: string }[],
) {
  if (entry.operation !== "set") return sizeSteps.map((value) => ({ label: value, value }));
  return entry.target === "size" ? [...sizes] : [{ label: "@size", value: "@size" }, ...sizes];
}
