import assert from "node:assert/strict";
import test from "node:test";
import { groupContributionTargets } from "../src/app/body/resource-modules/benefits/use-contribution-targets.ts";
import { benefitContributionSchema } from "../src/models/character-sheets/benefit.ts";
import { applyBenefits } from "../src/models/character-sheets/benefits/resolve.ts";
import {
  contributionWithTargetSchema,
  customContributionSchema,
} from "../src/models/character-sheets/character-sheet.ts";
import { computeStatistic } from "../src/models/character-sheets/contribution.ts";
import {
  contributionTargets,
  operationsFor,
  withOperation,
  withTarget,
} from "../src/models/character-sheets/contributions/targets.ts";
import {
  attackProfiles,
  statistics,
} from "../src/models/character-sheets/statistics/definitions.ts";
import { isValidFormula } from "../src/models/character-sheets/validate-benefits.ts";
import { creatureAbilities } from "../src/models/types/creature-ability.ts";
import { creatureSkills } from "../src/models/types/creature-skill.ts";

test("weapon filter availability and draft changes follow the target", () => {
  const target = "attacks.melee_weapon.damage";
  const entry = { formula: "1", operation: "add", target } as const;
  const self = { ...entry, target_filters: [{ all: [{ kind: "self" }] }] };
  assert.ok(benefitContributionSchema.safeParse(self).success);
  assert.ok(!customContributionSchema.safeParse({ ...self, id: crypto.randomUUID() }).success);
  const grip = benefitContributionSchema.parse({
    ...entry,
    target_filters: [{ all: [{ kind: "grip", operator: "is", value: "two_handed" }] }],
  });
  for (const other of [
    "attacks.thrown_weapon.damage",
    "attacks.unarmed.damage",
    "initiative",
  ] as const) {
    assert.ok(!benefitContributionSchema.safeParse({ ...grip, target: other }).success);
    const changed = withTarget(grip, other);
    assert.ok(!("target_filters" in changed) || !changed.target_filters);
  }
  const changed = withOperation(
    { ...entry, target_filters: [{ all: [{ kind: "weapon", operator: "is", values: [] }] }] },
    "add_dice",
  );
  assert.ok(!benefitContributionSchema.safeParse(changed).success);
  assert.ok("target_filters" in changed && changed.target_filters?.length);
});

test("damage notes respect conditions and primary damage type without changing the roll", () => {
  const damage = crypto.randomUUID();
  const note = benefitContributionSchema.parse({
    circumstance: { en: "Ignore resistance" },
    operation: "note",
    target: "attacks.unarmed.damage",
    target_filters: [{ all: [{ kind: "damage_type", operator: "is", values: [damage] }] }],
  });
  assert.ok(note.operation === "note");
  const calculate = (damage_type_id: string, condition: string) => {
    return computeStatistic({
      contributions: [
        { formula: "4", operation: "set_base", origin: { kind: "base" } },
        { ...note, condition, origin: { kind: "base" } },
      ],
      damage_type_id,
    });
  };
  const result = calculate(damage, "true");
  assert.equal(result.contributions[1]?.status, "applied");
  assert.equal(result.value, 4);
  assert.equal(result.dice, "");
  assert.equal(result.advantage, undefined);
  assert.equal(calculate(damage, "false").contributions[1]?.status, "condition_not_met");
  assert.equal(calculate(crypto.randomUUID(), "true").contributions[1]?.status, "filtered");
});

test("damage type follows additive operations but not unrelated targets", () => {
  const damage_type_id = crypto.randomUUID();
  const typed = {
    damage_type_id,
    formula: "2d6",
    operation: "add_dice",
    target: "attacks.melee_weapon.damage",
  };
  const entry = benefitContributionSchema.parse(typed);
  for (const operation of ["add", "subtract_dice"]) {
    const changed = withOperation(entry, operation);
    assert.ok("damage_type_id" in changed);
    assert.equal(changed.damage_type_id, damage_type_id);
  }
  assert.equal("damage_type_id" in withOperation(entry, "set_base"), false);
  assert.equal(
    benefitContributionSchema.safeParse({ ...typed, target: "initiative" }).success,
    false,
  );
  const changed = withTarget(entry, "initiative");
  assert.ok(!("damage_type_id" in changed) || changed.damage_type_id === undefined);
});

test("damage profiles support dice but not advantage in both editors", () => {
  for (const profile of attackProfiles) {
    const target = `attacks.${profile}.damage` as const;
    const operations = operationsFor(target);
    for (const schema of [contributionWithTargetSchema, benefitContributionSchema]) {
      for (const operation of ["add_dice", "subtract_dice"]) {
        assert.ok(operations.includes(operation));
        assert.ok(schema.safeParse({ formula: "1d6", operation, target }).success);
      }
      for (const operation of ["advantage", "disadvantage"]) {
        assert.ok(!operations.includes(operation));
        assert.ok(!schema.safeParse({ operation, target }).success);
      }
    }
  }
});

test("all selectors expand in place only for benefit contributions", () => {
  const id = crypto.randomUUID();
  const source = { id: crypto.randomUUID(), kind: "equipment" } as const;
  const entries = [
    { formula: "1", operation: "add", target: "skills.all.modifier" },
    { operation: "advantage", target: "abilities.all.save" },
    { operation: "advantage", target: "attacks.all.attack_bonus" },
    {
      operation: "note",
      target: "attacks.all_physical.damage",
      target_filters: [{ all: [{ kind: "weapon_property", operator: "any", values: ["light"] }] }],
    },
    { formula: "1", is_situational: true, operation: "add", target: "abilities.all.modifier" },
  ] as const;
  const targets: string[] = [];
  applyBenefits(
    [
      {
        contributions: entries.map((e) => benefitContributionSchema.parse(e)),
        description: {},
        id,
        name: {},
      },
    ],
    source,
    (entry, origin) => {
      assert.deepEqual(origin, { ...source, benefit_id: id });
      targets.push(entry.target);
      if (entry.target.startsWith("abilities.") && entry.target.endsWith(".modifier"))
        assert.ok("is_situational" in entry && entry.is_situational);
    },
  );
  assert.deepEqual(targets, [
    ...creatureSkills.map((skill) => `skills.${skill}.modifier`),
    ...creatureAbilities.map((ability) => `abilities.${ability}.save`),
    ...attackProfiles.map((profile) => `attacks.${profile}.attack_bonus`),
    ...["melee_weapon", "thrown_weapon", "ranged_weapon"].map(
      (profile) => `attacks.${profile}.damage`,
    ),
    ...creatureAbilities.map((ability) => `abilities.${ability}.modifier`),
  ]);
  for (const entry of entries) assert(!contributionWithTargetSchema.safeParse(entry).success);
  assert(!isValidFormula("@all", "number"));
  assert(
    !benefitContributionSchema.safeParse({ operation: "advantage", target: "attacks.all.damage" })
      .success,
  );
  assert(operationsFor("attacks.all.damage").includes("add_dice"));
  assert(!operationsFor("attacks.all_physical.save_dc").includes("advantage"));
  assert(
    !benefitContributionSchema.safeParse({ operation: "advantage", target: "abilities.all.score" })
      .success,
  );
});

test("every contribution target has exactly one path in the editor", () => {
  const groups = groupContributionTargets("it", (key) => key);
  const targets = groups.flatMap((group) =>
    group.items.flatMap((item) => item.fields.map((field) => field.value)),
  );
  assert.deepEqual(targets.sort(), [...contributionTargets].sort());
  assert(targets.includes("initiative"));
});

test("every editor operation produces a valid contribution after resource selection", () => {
  for (const target of contributionTargets) {
    const draft = withTarget({ formula: "1", operation: "add", target: "armor_class" }, target);
    assert.equal(draft.target, target);
    if (draft.target === "proficiencies.weapon_filter") {
      assert(contributionWithTargetSchema.safeParse(draft).success);
      assert(
        !contributionWithTargetSchema.safeParse({
          ...draft,
          value: { properties_any: [] },
        }).success,
      );
    }
    if (draft.target === "spells") draft.value.spell_id = crypto.randomUUID();
    const entry =
      "value" in draft && !draft.value
        ? contributionWithTargetSchema.parse({ ...draft, value: crypto.randomUUID() })
        : draft;
    for (const operation of operationsFor(target)) {
      const next = withOperation(entry, operation);
      assert.equal(next.operation, operation);
      assert.equal(next.target, target);
      assert(contributionWithTargetSchema.safeParse(next).success, `${target}: ${operation}`);
    }
  }
});

test("statistic references are unique and defaults and limits compile", () => {
  const variables = new Set<string>();
  for (const definition of Object.values(statistics)) {
    assert(!variables.has(definition.variable), definition.variable);
    variables.add(definition.variable);
    assert(isValidFormula(definition.default, "number"), definition.variable);
    assert(isValidFormula(definition.maximum, "number"), definition.variable);
  }
});

test("benefits combine conditions without mutating the source and preserve both IDs", () => {
  const source = { id: crypto.randomUUID(), kind: "species" } as const;
  const id = crypto.randomUUID();
  const entry = {
    condition: "@dex > 10",
    formula: "2",
    operation: "add",
    target: "initiative",
  } as const;
  let count = 0;
  applyBenefits(
    [
      {
        condition: "@level > 1",
        contributions: [entry],
        description: {},
        id,
        name: { en: "Test" },
      },
    ],
    source,
    (contribution, origin) => {
      count++;
      assert.deepEqual(origin, { ...source, benefit_id: id });
      assert.equal(contribution.condition, "(@level > 1) && (@dex > 10)");
    },
  );
  assert.equal(count, 1);
  assert.equal(entry.condition, "@dex > 10");
});
