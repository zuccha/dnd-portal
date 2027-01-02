import { benefitContributionSchema, type BenefitContribution } from "../benefit";
import { rollOperationsFor, sizeSteps } from "../character-sheet";
import { characterDefenseSchema, type ContributionWithTarget } from "../character-sheet";
import { rollOperationSchema } from "../contribution";
import { characterStatisticSchema } from "../statistics/definitions";
import { standardCurrencies } from "./currencies";
import { isSpeedExemption, isSpeedExemptionEntry, speedExemptionSchema } from "./speed";

//------------------------------------------------------------------------------
// Value Targets
//------------------------------------------------------------------------------

type ValueContribution =
  | Extract<ContributionWithTarget, { target: "proficiencies.weapon_filter" }>
  | Exclude<Extract<ContributionWithTarget, { value: string }>, { target: "currencies" }>;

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
  "proficiencies.weapon_filter": {
    operation: "grant",
    target: "proficiencies.weapon_filter",
    value: { category: "martial", properties_any: ["light"] },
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
  "spells" as const,
  ...characterStatisticSchema.options,
  ...speedExemptionSchema.shape.target.options,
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
  if (isSpeedExemption(target)) return ["grant", "revoke"];
  if (target === "currencies") return ["grant", "alter", "revoke"];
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
  const effects =
    target.includes("#") || target.includes(".all.")
      ? /\.(modifier|save)$/.test(target)
        ? rollOperationSchema.options
        : []
      : rollOperationsFor(characterStatisticSchema.parse(target));
  return ["set_base", "set_base_if_better", "set_final", "set_final_if_better", "add", ...effects];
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
  if (isSpeedExemption(target)) return { circumstance, condition, operation: "grant", target };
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
    return benefitContributionSchema.parse({
      ...entry,
      ...(!target.endsWith(".damage") && { damage_type_id: undefined }),
      target,
    });
  return benefitContributionSchema.parse({
    circumstance,
    condition,
    formula: "0",
    operation: "add",
    target,
  });
}

//------------------------------------------------------------------------------
// Change Contribution Operation
//------------------------------------------------------------------------------

export function withOperation(entry: BenefitContribution, operation: string): BenefitContribution {
  if (entry.operation === operation || entry.target === "spells") return entry;
  if (isSpeedExemptionEntry(entry)) return benefitContributionSchema.parse({ ...entry, operation });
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
  const { circumstance, condition, is_situational, target } = entry;
  const damageType =
    "damage_type_id" in entry && entry.damage_type_id
      ? { damage_type_id: entry.damage_type_id }
      : {};
  switch (operation) {
    case "advantage":
    case "disadvantage":
      return benefitContributionSchema.parse({
        circumstance,
        condition,
        is_situational,
        operation,
        target,
      });
    case "add_dice":
    case "subtract_dice": {
      const formula =
        entry.operation === "add_dice" || entry.operation === "subtract_dice"
          ? entry.formula
          : "1d4";
      return benefitContributionSchema.parse({
        ...damageType,
        circumstance,
        condition,
        formula,
        is_situational,
        operation,
        target,
      });
    }
    case "add":
    case "set_base":
    case "set_base_if_better":
    case "set_final":
    case "set_final_if_better": {
      const formula =
        "formula" in entry && !rollOperationSchema.safeParse(entry.operation).success
          ? entry.formula.trim() || "0"
          : "0";
      return benefitContributionSchema.parse({
        ...damageType,
        circumstance,
        condition: condition?.trim() || undefined,
        formula,
        is_situational,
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
