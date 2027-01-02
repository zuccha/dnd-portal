import { creatureAbilities } from "../../types/creature-ability";
import { creatureSkills } from "../../types/creature-skill";
import { contributionWithTargetSchema } from "../character-sheet";
import { bindFormula, resolveChoices, type ChoiceScope } from "../choices/resolve";
import { selectedAttackTargets } from "../statistics/definitions";
import { filterKinds } from "../target-filters";
import { bindVariants } from "./description";
import { matchesOption } from "./list";
import type { Benefit, BenefitContribution } from "../benefit";
import type { ContributionOrigin } from "../contribution";
import type { ApplyContribution } from "../sources/collect";

//------------------------------------------------------------------------------
// Apply Benefits
//------------------------------------------------------------------------------

export function applyBenefits(
  benefits: Benefit[],
  source: Extract<ContributionOrigin, { id: string }>,
  apply: ApplyContribution,
  scope = resolveChoices([], {}, 0),
  inherited?: string,
) {
  const activatableBenefits = [];
  for (const benefit of benefits) {
    if (!matchesOption(benefit, scope.answers)) continue;
    const extra = benefit.condition;
    const level = benefit.minimum_level;
    const local = level ? `@level >= ${level}${extra ? ` && (${extra})` : ""}` : extra;
    const condition = inherited && local ? `(${inherited}) && (${local})` : (inherited ?? local);
    const origin = { ...source, benefit_id: benefit.id };
    if (benefit.activation)
      activatableBenefits.push({
        ...benefit,
        activation: benefit.activation,
        condition: bindFormula(condition, scope),
        choices: scope.answers,
        description_variants: bindVariants(benefit, scope),
        id: source.grant_path ? `${source.grant_path}/${benefit.id}` : benefit.id,
        origin,
        conditionIfEquipped:
          source.kind === "equipment" && condition
            ? () => {
                const formulas = new Map(scope.formulas);
                formulas.set("$self.equipped", true);
                formulas.set("$self.attuned", true);
                return bindFormula(condition, { ...scope, formulas });
              }
            : undefined,
        counters: (benefit.counter_ids ?? []).flatMap((id) => scope.counters?.get(id) ?? []),
      });
    for (const entry of benefit.contributions) {
      for (const { definition, selection } of expand(entry, scope)) {
        const when = definition.condition;
        const combined = condition && when ? `(${condition}) && (${when})` : (condition ?? when);
        apply(
          { ...definition, condition: bindFormula(combined, scope) },
          {
            ...origin,
            ...selection,
            ...(combined?.includes("$self.") || combined?.includes("remaining(")
              ? { condition_formula: combined }
              : {}),
            ...(benefit.circumstance || entry.circumstance
              ? { circumstance: { ...benefit.circumstance, ...entry.circumstance } }
              : {}),
          },
          level ?? undefined,
        );
      }
    }
  }
  return activatableBenefits;
}

//------------------------------------------------------------------------------
// Expand Choice Targets and Values
//------------------------------------------------------------------------------

function* expand(entry: BenefitContribution, scope: ChoiceScope) {
  if (entry.target === "currencies" || entry.target === "proficiencies.weapon_filter") {
    yield { definition: entry, selection: undefined };
    return;
  }
  if (entry.target === "spells") {
    const { ability, spell_id } = entry.value;
    const stat = ability?.startsWith("#") ? scope.bindings.get(ability)?.[0]?.value : ability;
    const spells = spell_id.startsWith("#") ? (scope.bindings.get(spell_id) ?? []) : [undefined];
    for (const binding of spells) {
      const result = contributionWithTargetSchema.safeParse({
        ...entry,
        value: { ...entry.value, ability: stat, spell_id: binding?.value ?? spell_id },
      });
      const source = binding ?? (ability ? scope.bindings.get(ability)?.[0] : undefined);
      if (result.success)
        yield {
          definition: result.data,
          selection: source && { choice_id: source.choice_id, option_id: source.option_id },
        };
    }
    return;
  }
  const attacks = selectedAttackTargets(entry.target);
  const ref = "value" in entry ? entry.value : entry.target.split(".")[1];
  // Only statistic targets expand here. Defense values use their own "all" semantics.
  const bindings =
    attacks ??
    (!("value" in entry) && ref === "all"
      ? entry.target.startsWith("skills.")
        ? creatureSkills
        : creatureAbilities
      : ref?.startsWith("#")
        ? (scope.bindings.get(ref) ?? [])
        : [undefined]);
  for (const binding of bindings) {
    const resolved = { ...entry };
    const selection = typeof binding === "object" ? binding : undefined;
    if (binding) {
      const value = typeof binding === "string" ? binding : binding.value;
      if (attacks) {
        Object.assign(resolved, { target: value });
        // Discard incompatible OR groups without weakening any AND group.
        if ("target_filters" in resolved && resolved.target_filters?.length) {
          const allowed = filterKinds(value, true);
          resolved.target_filters = resolved.target_filters.filter((group) =>
            group.all.every((filter) => allowed.includes(filter.kind)),
          );
          if (!resolved.target_filters.length) continue;
        }
      } else if ("value" in resolved) resolved.value = value;
      else Object.assign(resolved, { target: entry.target.replace(ref!, value) });
    }
    if ("formula" in resolved) resolved.formula = bindFormula(resolved.formula, scope)!;
    if (resolved.operation === "add") resolved.maximum = bindFormula(resolved.maximum, scope);
    const result = contributionWithTargetSchema.safeParse(resolved);
    if (result.success)
      yield {
        definition: result.data,
        selection: selection && { choice_id: selection.choice_id, option_id: selection.option_id },
      };
  }
}

//------------------------------------------------------------------------------
// Describe Resolved Benefits
//------------------------------------------------------------------------------

export function resolvedBenefits(entries: Benefit[], scope: ChoiceScope) {
  return entries
    .filter((b) => matchesOption(b, scope.answers))
    .map((b) => ({
      minimum_level: b.minimum_level,
      group: b.group,
      description_variants: bindVariants(b, scope),
      circumstance: b.circumstance,
      condition: bindFormula(b.condition, scope),
      description: b.description,
      hide_name: b.hide_name,
      id: b.id,
      name: b.name,
    }));
}
