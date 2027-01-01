import { bindCounters } from "../benefits/counters";
import { applyBenefits, resolvedBenefits } from "../benefits/resolve";
import { resolveChoices, type ResolvedChoice } from "../choices/resolve";
import { standardCurrencies, type CurrencyContribution } from "../contributions/currencies";
import { isSpeedExemptionEntry, type SpeedExemption } from "../contributions/speed";
import { statistics } from "../statistics/definitions";
import { defaultContributions } from "../statistics/resolve";
import { applyArmor, collectArmor } from "./armor";
import { collectBackground } from "./background";
import { collectEquipmentBenefits } from "./equipment";
import { collectLevels } from "./levels";
import { collectSpecies } from "./species";
import type {
  CharacterSheet,
  ContributionWithTarget,
  DefenseContribution,
  ProficiencyContribution,
  TraitContribution,
} from "../character-sheet";
import type { SheetCatalogue } from "../choices/resources";
import type { ContributionOrigin } from "../contribution";
import type { SpellContribution } from "../contributions/spells";

//------------------------------------------------------------------------------
// Granted Feat
//------------------------------------------------------------------------------

export type GrantedFeat = {
  acquired_level: number | null;
  benefits: ReturnType<typeof resolvedBenefits>;
  choices: ResolvedChoice[];
  condition?: string;
  error?: "cycle" | "missing";
  id: string;
  origin: ContributionOrigin;
  path: string;
  revoked: boolean;
};

//------------------------------------------------------------------------------
// Apply Contribution
//------------------------------------------------------------------------------

export type ApplyContribution = (
  entry: ContributionWithTarget,
  origin: ContributionOrigin,
  minimumLevel?: number,
) => void;

//------------------------------------------------------------------------------
// Collect Contributions
//------------------------------------------------------------------------------

export function collectContributions(sheet: CharacterSheet, catalogue?: SheetCatalogue) {
  const armor = collectArmor(sheet, catalogue);
  const feats: GrantedFeat[] = [];
  const revoked = new Set(
    sheet.custom.flatMap((entry) =>
      entry.target === "feats" && entry.operation === "revoke" ? [entry.grant_path] : [],
    ),
  );
  const activeFeats = new Set<string>();
  const featUses: ReturnType<typeof applyBenefits> = [];
  const groups = defaultContributions();
  const exemptions: (SpeedExemption & { origin: ContributionOrigin })[] = [];
  const spells: (SpellContribution & { origin: ContributionOrigin })[] = [];
  const currencies: (CurrencyContribution & { origin: ContributionOrigin })[] = [];
  const defenses: (DefenseContribution & { origin: ContributionOrigin })[] = [];
  const proficiencies: (ProficiencyContribution & { origin: ContributionOrigin })[] = [];
  const traits: (TraitContribution & { origin: ContributionOrigin })[] = [];

  function apply(
    entry: ContributionWithTarget,
    origin: ContributionOrigin,
    minimumLevel = 1,
    grantedLevel?: number | null,
  ) {
    if (isSpeedExemptionEntry(entry)) {
      exemptions.push({ ...entry, origin });
    } else if (!("value" in entry)) {
      const { target, ...definition } = entry;
      groups[statistics[target].variable]!.push({ ...definition, origin });
    } else if (entry.target === "currencies") {
      currencies.push({ ...entry, origin });
    } else if (entry.target === "damage_defenses" || entry.target === "condition_defenses") {
      defenses.push({ ...entry, origin });
    } else if (entry.target === "feats") {
      const id = entry.value;
      const parent = "id" in origin ? (origin.grant_path ?? origin.id) : origin.kind;
      const benefit = "benefit_id" in origin ? origin.benefit_id : undefined;
      const path = [parent, benefit, id].filter(Boolean).join("/");
      const feat = catalogue?.feat.get(id);
      const level = entry.acquired_level ?? grantedLevel ?? acquisitionLevel(origin);
      const grant: GrantedFeat = {
        acquired_level: level === null ? null : Math.max(level, minimumLevel),
        benefits: [],
        choices: [],
        condition: entry.condition,
        id,
        origin,
        path,
        revoked: revoked.has(path),
      };
      feats.push(grant);
      if (activeFeats.has(id) || !feat) {
        grant.error = feat ? "cycle" : "missing";
        return;
      }

      const scope = resolveChoices(
        feat.choices,
        sheet.feat_choices[path] ?? {},
        sheet.levels.length,
        catalogue,
        sheet.illumination,
        armor,
      );
      bindCounters(scope, feat.counters, sheet.spent_uses, path);
      grant.benefits = resolvedBenefits(feat.benefits, scope);
      grant.choices = scope.answers;
      if (grant.revoked) return;
      activeFeats.add(id);
      featUses.push(
        ...applyBenefits(
          feat.benefits,
          { grant_path: path, granted_by: origin, id, kind: "feat" },
          (definition, source, unlock) =>
            apply(definition, source, Math.max(minimumLevel, unlock ?? 1), grant.acquired_level),
          scope,
          entry.condition,
        ),
      );
      activeFeats.delete(id);
    } else if (entry.target === "spells") {
      spells.push({ ...entry, origin });
    } else if (
      entry.target === "size" ||
      entry.target === "carrying_capacity.size" ||
      entry.target === "alignment"
    ) {
      traits.push({ ...entry, origin });
    } else {
      proficiencies.push({ ...entry, origin });
    }
  }

  for (const value of standardCurrencies)
    apply({ operation: "grant", target: "currencies", value }, { kind: "base" });
  // Resolve granted feats after their sources, independently of the grant's position.
  const pendingFeats: Parameters<ApplyContribution>[] = [];
  const collect: ApplyContribution = (entry, origin, minimumLevel) => {
    if (entry.target === "feats") pendingFeats.push([entry, origin, minimumLevel]);
    else apply(entry, origin, minimumLevel);
  };
  for (const entry of sheet.base) collect(entry, { kind: "base" });

  const species = collectSpecies(sheet, collect, armor, catalogue);
  const backgroundToolVariant = collectBackground(sheet, collect, catalogue);
  const classes = collectLevels(sheet, collect, catalogue);
  for (const grant of pendingFeats) apply(...grant);
  applyArmor(armor, apply);
  const equipment = collectEquipmentBenefits(sheet, armor, apply, catalogue);
  for (const { description: _description, id, ...entry } of sheet.custom) {
    if (entry.target === "feats" && entry.operation === "revoke") continue;
    apply(entry, {
      ...("circumstance" in entry && entry.circumstance
        ? { circumstance: entry.circumstance }
        : {}),
      id,
      kind: "custom",
    });
  }

  return {
    ...species,
    activatableBenefits: [...species.activatableBenefits, ...featUses, ...equipment.activations],
    equipmentScopes: equipment.scopes,
    armor,
    backgroundToolVariant,
    classes,
    currencies,
    defenses,
    feats,
    groups,
    exemptions,
    proficiencies,
    spells,
    traits,
  };
}

//------------------------------------------------------------------------------
// Feat Acquisition Level
//------------------------------------------------------------------------------

function acquisitionLevel(origin: ContributionOrigin): number | null {
  if (origin.kind === "level") return origin.level;
  if ("granted_by" in origin && origin.granted_by) return acquisitionLevel(origin.granted_by);
  return origin.kind === "background" || origin.kind === "species" ? 1 : null;
}
