import assert from "node:assert/strict";
import test from "node:test";
import { benefitListSchema } from "../src/models/character-sheets/benefit.ts";
import { characterSheetSchema } from "../src/models/character-sheets/character-sheet.ts";
import { resolveChoices } from "../src/models/character-sheets/choices/resolve.ts";
import { choiceSchema } from "../src/models/character-sheets/choices/schema.ts";
import { computeCharacterSheet } from "../src/models/character-sheets/computed-character-sheet.ts";
import type { SheetCatalogue } from "../src/models/character-sheets/choices/resources.ts";

test("a feat cycle stops locally and independent grants retain their choices and uses", () => {
  const a = crypto.randomUUID();
  const b = crypto.randomUUID();
  const first = crypto.randomUUID();
  const second = crypto.randomUUID();
  const choice = crypto.randomUUID();
  const name = { en: "Example" };
  const grant = (value: string) => ({ operation: "grant", target: "feats", value });
  const counters = [
    {
      id: crypto.randomUUID(),
      key: "example",
      maximum: "1",
      name,
      recharge: [{ event: "long_rest" }],
    },
  ];
  const benefit = (value: string) => ({
    activation: { type: "special" },
    contributions: [grant(value), { formula: "1", operation: "add", target: "initiative" }],
    id: crypto.randomUUID(),
    name,
    counter_ids: [counters[0]!.id],
  });
  const catalogue = {
    feat: new Map([
      [a, { choices: [], counters, benefits: benefitListSchema.parse([benefit(b)]) }],
      [
        b,
        {
          counters,
          benefits: benefitListSchema.parse([
            benefit(a),
            {
              contributions: [
                {
                  formula: "1",
                  operation: "set_base_if_better",
                  target: "skills.#training.proficiency",
                },
              ],
              id: crypto.randomUUID(),
              name,
            },
          ]),
          choices: [
            choiceSchema.parse({
              count: 1,
              id: choice,
              key: "training",
              name,
              sources: [{ enum: "skill", type: "enum", values: [] }],
            }),
          ],
        },
      ],
    ]),
  } as unknown as SheetCatalogue;
  const sheet = characterSheetSchema.parse({
    custom: [first, second].map((id) => ({ ...grant(a), description: "test", id })),
    id: crypto.randomUUID(),
    name: "Test",
    source_id: crypto.randomUUID(),
  });
  const initial = computeCharacterSheet(sheet, catalogue);
  assert.equal(initial.feats.filter((f) => f.error === "cycle").length, 2);
  assert.equal(initial.initiative.value, 4);
  const paths = initial.feats.filter((f) => f.id === b).map((f) => f.path);
  sheet.feat_choices[paths[0]!] = { [choice]: ["stealth"] };
  sheet.feat_choices[paths[1]!] = { [choice]: ["insight"] };
  sheet.spent_uses[initial.activatable_benefits[0]!.counters[0]!.id] = 1;
  const result = computeCharacterSheet(sheet, catalogue);
  assert.equal(result.skills.stealth.proficiency.value, 1);
  assert.equal(result.skills.insight.proficiency.value, 1);
  assert.equal(result.activatable_benefits.filter((b) => b.counters[0]?.spent === 1).length, 1);
  const target = result.feats.find((f) => f.path === paths[0])!;
  const revoke = characterSheetSchema.parse({
    ...sheet,
    custom: [
      ...sheet.custom,
      {
        grant_path: target.path,
        id: crypto.randomUUID(),
        operation: "revoke",
        target: "feats",
        value: b,
      },
    ],
  });
  const disabled = computeCharacterSheet(revoke, catalogue);
  assert.equal(disabled.feats.find((f) => f.path === target.path)?.revoked, true);
  assert.equal(disabled.feats.filter((f) => f.error === "cycle").length, 1);
  assert.equal(disabled.skills.stealth.proficiency.value, 0);
  assert.equal(disabled.skills.insight.proficiency.value, 1);
  assert.equal(disabled.initiative.value, 3);
  assert.equal(disabled.activatable_benefits.length, 3);
  revoke.custom.pop();
  const restored = computeCharacterSheet(revoke, catalogue);
  assert.deepEqual(restored.feats, result.feats);
  assert.deepEqual(
    restored.activatable_benefits.map(({ id, counters }) => [id, counters[0]?.spent]),
    result.activatable_benefits.map(({ id, counters }) => [id, counters[0]?.spent]),
  );
  sheet.custom.shift();
  const remaining = computeCharacterSheet(sheet, catalogue);
  assert.equal(remaining.skills.stealth.proficiency.value, 0);
  assert.equal(remaining.skills.insight.proficiency.value, 1);
});

test("origin feat choices reject general feats", () => {
  const id = crypto.randomUUID();
  const choice = choiceSchema.parse({
    count: 1,
    id,
    key: "versatile",
    name: { en: "Versatile" },
    sources: [
      { filters: { categories: ["origin"] }, kind: "feat", resource_ids: [], type: "resource" },
    ],
  });
  const feat = new Map([[id, { category: "general" }]]);
  const resolve = () =>
    resolveChoices([choice], { [id]: [id] }, 1, { feat } as unknown as SheetCatalogue).answers[0]
      ?.status;
  assert.equal(resolve(), "invalid");
  feat.set(id, { category: "origin" });
  assert.equal(resolve(), "complete");
});

test("mixed choices share a count and bind each selection to its own type", () => {
  const id = crypto.randomUUID();
  const choice = choiceSchema.parse({
    count: 3,
    id,
    key: "training",
    name: { en: "Training" },
    sources: [
      { enum: "skill", key: "skill", type: "enum", values: [] },
      { key: "tool", kind: "tool", resource_ids: [], type: "resource" },
    ],
  });
  const tools = Array.from({ length: 3 }, () => crypto.randomUUID());
  const category = crypto.randomUUID();
  const tool = new Map(tools.map((id) => [id, { is_abstract: false }]));
  tool.set(category, { is_abstract: true });
  const resolve = (selected: string[]) =>
    resolveChoices([choice], { [id]: selected }, 1, { tool } as unknown as SheetCatalogue);
  const skills = ["acrobatics", "stealth", "athletics"];
  for (let n = 0; n <= 3; n++) {
    const scope = resolve([
      ...skills.slice(0, n).map((s) => `skill/${s}`),
      ...tools.slice(n).map((t) => `tool/${t}`),
    ]);
    assert.equal(scope.answers[0]?.status, "complete");
    assert.deepEqual(
      scope.bindings.get("#training/skill")?.map((b) => b.value),
      skills.slice(0, n),
    );
    assert.deepEqual(
      scope.bindings.get("#training/tool")?.map((b) => b.value),
      tools.slice(n),
    );
  }
  assert.equal(resolve(skills.slice(1).map((s) => `skill/${s}`)).answers[0]?.status, "incomplete");
  for (const invalid of [category, crypto.randomUUID(), "stealth"]) {
    const scope = resolve([
      "skill/stealth",
      "skill/athletics",
      invalid === "stealth" ? "skill/stealth" : `tool/${invalid}`,
    ]);
    assert.equal(scope.answers[0]?.status, "invalid");
    assert.deepEqual(scope.bindings.get("#training/skill"), []);
  }
});

test("a feat granted first in base applies after base defenses and scores but before custom", () => {
  const id = crypto.randomUUID();
  const damage = crypto.randomUUID();
  const target = "damage_defenses";
  const catalogue = {
    feat: new Map([
      [
        id,
        {
          choices: [],
          benefits: benefitListSchema.parse([
            {
              id: crypto.randomUUID(),
              name: { en: "Example" },
              contributions: [
                { operation: "resistance", target, value: damage },
                { formula: "1", operation: "add", target: "abilities.dexterity.score" },
              ],
            },
          ]),
        },
      ],
    ]),
  } as unknown as SheetCatalogue;
  const sheet = characterSheetSchema.parse({
    base: [
      { operation: "grant", target: "feats", value: id },
      { operation: "vulnerability", target, value: damage },
      { formula: "14", operation: "set_base", target: "abilities.dexterity.score" },
    ],
    custom: [{ id: crypto.randomUUID(), operation: "immunity", target, value: damage }],
    id: crypto.randomUUID(),
    name: "Test",
    source_id: crypto.randomUUID(),
  });
  const result = computeCharacterSheet(sheet, catalogue);
  assert.deepEqual(
    result.defense_contributions.map((entry) => entry.origin.kind),
    ["base", "feat", "custom"],
  );
  assert.equal(result.abilities.dexterity.score.value, 15);
  assert.equal(result.damage_defenses[damage], "immunity");
});
