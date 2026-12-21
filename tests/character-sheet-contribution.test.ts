import assert from "node:assert/strict";
import test from "node:test";
import {
  computeStatistic,
  contributionSchema,
  type StatisticContribution,
} from "../src/models/character-sheets/contribution.ts";

test("selects the best eligible armor formula, then adds bonuses", () => {
  const contributions: StatisticContribution[] = [
    { formula: "10 + @dex", operation: "set", origin: { kind: "base" } },
    {
      condition: "!@shield",
      formula: "10 + @dex + @wis",
      operation: "alternative",
      origin: { id: "monk", kind: "feature" },
    },
    {
      formula: "10 + @dex + @con",
      operation: "alternative",
      origin: { id: "barbarian", kind: "feature" },
    },
    { formula: "2", operation: "add", origin: { id: "temple", kind: "custom" } },
  ];
  const allowed = {
    "@con": "number",
    "@dex": "number",
    "@shield": "boolean",
    "@wis": "number",
  } as const;
  const values = { "@con": 2, "@dex": 3, "@shield": false, "@wis": 4 };
  assert.equal(computeStatistic({ contributions }, allowed, values).value, 19);
  const result = computeStatistic({ contributions }, allowed, { ...values, "@shield": true });
  assert.equal(result.value, 17);
  assert.deepEqual(
    result.contributions.map((c) => c.status),
    ["superseded", "condition_not_met", "applied", "applied"],
  );
  assert.deepEqual(result.contributions[2]?.origin, { id: "barbarian", kind: "feature" });
});

test("uses the last active set, retains earlier bonuses and isolates resource values", () => {
  const contributions: StatisticContribution[] = [
    { formula: "10", operation: "set", origin: { kind: "base" } },
    {
      formula: "$self.bonus",
      operation: "add",
      origin: { id: "ring", kind: "equipment" },
      self: { bonus: 1 },
    },
    { formula: "16", operation: "set", origin: { id: "armor", kind: "equipment" } },
    {
      formula: "$self.bonus",
      operation: "add",
      origin: { id: "shield", kind: "equipment" },
      self: { bonus: 2 },
    },
    {
      condition: "false",
      formula: "20",
      operation: "set",
      origin: { id: "inactive", kind: "custom" },
    },
  ];
  assert.equal(computeStatistic({ contributions }, { "$self.bonus": "number" }).value, 19);
});

test("can minimize and breaks ties in favor of the current base", () => {
  const contributions: StatisticContribution[] = [
    { formula: "5", operation: "alternative", origin: { id: "a", kind: "feature" } },
    { formula: "10", operation: "set", origin: { kind: "base" } },
    { formula: "10", operation: "alternative", origin: { id: "b", kind: "feature" } },
  ];
  assert.equal(computeStatistic({ best_value: "min", contributions }).value, 5);
  assert.equal(computeStatistic({ contributions }).contributions[1]?.status, "applied");
});

test("removing independent overrides restores previous effects", () => {
  const contributions: StatisticContribution[] = [
    { formula: "15", operation: "set", origin: { kind: "base" } },
    { formula: "2", operation: "add", origin: { id: "blessing", kind: "custom" } },
    { formula: "12", operation: "override", origin: { id: "curse", kind: "custom" } },
    { formula: "0", operation: "override", origin: { id: "second", kind: "custom" } },
  ];
  const result = computeStatistic({ contributions });
  assert.equal(result.value, 0);
  assert.deepEqual(
    result.contributions.map((c) => c.status),
    ["overridden", "overridden", "overridden", "applied"],
  );
  assert.equal(computeStatistic({ contributions: contributions.slice(0, 3) }).value, 12);
  assert.equal(computeStatistic({ contributions: contributions.slice(0, 2) }).value, 17);
});

test("limits each increase without reducing an existing score or limiting penalties", () => {
  const contributions: StatisticContribution[] = [
    { formula: "19", operation: "set", origin: { kind: "base" } },
    { formula: "2", operation: "add", origin: { id: "increase", kind: "feat" } },
    { formula: "1", maximum: "30", operation: "add", origin: { id: "epic", kind: "feat" } },
    { formula: "1", maximum: "@limit", operation: "add", origin: { id: "ordinary", kind: "feat" } },
    { formula: "-2", operation: "add", origin: { id: "penalty", kind: "custom" } },
  ];
  const result = computeStatistic(
    { contributions, maximum: 20 },
    { "@limit": "number" },
    { "@limit": 20 },
  );
  assert.equal(result.value, 19);
  assert.deepEqual(
    result.contributions.slice(1).map((c) => c.applied_amount),
    [1, 1, 0, -2],
  );
  assert.equal(result.contributions[1]?.value, 2);
});

test("isolates invalid contributions and does not assume an implicit zero base", () => {
  const contributions: StatisticContribution[] = [
    { formula: "1 / 0", operation: "set", origin: { kind: "base" } },
    { formula: "false", operation: "override", origin: { id: "a", kind: "custom" } },
    { condition: "1", formula: "3", operation: "add", origin: { id: "b", kind: "custom" } },
    { formula: "1", maximum: "false", operation: "add", origin: { id: "c", kind: "custom" } },
    { formula: "2", operation: "add", origin: { id: "d", kind: "custom" } },
  ];
  const result = computeStatistic({ contributions });
  assert.equal(result.value, undefined);
  assert.ok(result.contributions.slice(0, 4).every((c) => c.status === "error" && c.error));
  assert.equal(
    computeStatistic({
      contributions: [
        ...contributions,
        { formula: "10", operation: "set", origin: { kind: "base" } },
      ],
    }).value,
    12,
  );
});

test("validates contribution definitions independently of the sheet", () => {
  assert.deepEqual(contributionSchema.parse({ formula: " 2 ", maximum: "20", operation: "add" }), {
    formula: "2",
    maximum: "20",
    operation: "add",
  });
  assert.equal(contributionSchema.safeParse({ formula: " ", operation: "set" }).success, false);
  assert.equal(
    contributionSchema.safeParse({ formula: "2", operation: "alternative_min" }).success,
    false,
  );
});
