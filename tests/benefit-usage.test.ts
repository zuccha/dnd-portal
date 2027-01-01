import assert from "node:assert/strict";
import test from "node:test";
import { benefitSchema, counterSchema } from "../src/models/character-sheets/benefit.ts";
import { bindCounters } from "../src/models/character-sheets/benefits/counters.ts";
import { applyBenefits } from "../src/models/character-sheets/benefits/resolve.ts";
import {
  computeActivatableBenefits,
  rechargeBenefits,
} from "../src/models/character-sheets/benefits/usage.ts";
import { resolveChoices } from "../src/models/character-sheets/choices/resolve.ts";
import {
  isValidFormula,
  validRechargeFormula,
  validateBenefits,
} from "../src/models/character-sheets/validate-benefits.ts";

test("interval recharges retain their duration without triggering on rests or dawn", () => {
  const id = crypto.randomUUID();
  const rule = { event: "interval", interval: 604800 };
  const random = { dice: "1d8", event: "random_interval", unit: "hr" };
  const data = { id, key: "example", name: {}, maximum: "1", recharge: [rule, random] };
  for (const invalid of [
    { event: "interval" },
    { ...rule, interval: 0 },
    { ...rule, interval: 1.5 },
    { ...rule, event: "dawn" },
    { ...random, dice: undefined },
    { ...random, dice: "1d0" },
    { ...random, unit: undefined },
    { ...random, unit: "week" },
    { ...random, interval: 3600 },
    { ...random, event: "dawn" },
  ]) {
    assert.equal(counterSchema.safeParse({ ...data, recharge: [invalid] }).success, false);
  }
  const entries = applyBenefits(
    [benefitSchema.parse({ activation: { type: "action" }, id, name: {}, counter_ids: [id] })],
    { id: crypto.randomUUID(), kind: "equipment" },
    () => {},
    bindCounters(resolveChoices([], {}, 1), [counterSchema.parse(data)]),
  );
  const spent = { [id]: 1 };
  const rows = computeActivatableBenefits(entries, {}, spent);
  assert.equal(rows[0]?.counters[0]?.recharge[0]?.interval, rule.interval);
  assert.equal(rows[0]?.counters[0]?.recharge[1]?.dice, random.dice);
  assert.equal(rows[0]?.counters[0]?.recharge[1]?.unit, random.unit);
  assert.deepEqual(rechargeBenefits(spent, rows, "long_rest"), spent);
  assert.deepEqual(rechargeBenefits(spent, rows, "dawn"), spent);
});

test("dice are restricted to recharge amounts and rolled only on eligible events", () => {
  assert.equal(validRechargeFormula("2d4 + @pb", "number", []), true);
  assert.equal(validRechargeFormula("1d4 > 1", "boolean", []), false);
  assert.equal(isValidFormula("1d4", "number"), false);
  for (const invalid of ["1d0", "0d6", "1.5d6", "513d6", "1d6 +"]) {
    assert.equal(validRechargeFormula(invalid, "number", []), false);
  }
  const id = crypto.randomUUID();
  const counter = counterSchema.parse({
    id,
    key: "example",
    name: {},
    ...{
      maximum: "7",
      recharge: [{ amount: "2d4 + @pb", condition: "@remaining < 3", event: "dawn" }],
    },
  });
  const benefit = benefitSchema.parse({
    activation: { type: "action" },
    id,
    name: {},
    counter_ids: [id],
  });
  const entries = applyBenefits(
    [benefit],
    { id: crypto.randomUUID(), kind: "equipment" },
    () => {},
    bindCounters(resolveChoices([], {}, 1), [counter]),
  );
  const spent = { [id]: 7 };
  const rows = computeActivatableBenefits(entries, { "@pb": 2 }, spent);
  const rolls: number[] = [];
  function roll(sides: number) {
    rolls.push(sides);
    return 2;
  }
  rechargeBenefits(spent, rows, "long_rest", roll);
  assert.deepEqual(rechargeBenefits(spent, rows, "dusk", roll), spent);
  rechargeBenefits({ [id]: 3 }, rows, "dawn", roll);
  assert.equal(rolls.length, 0);
  assert.deepEqual(rechargeBenefits(spent, rows, "dawn", roll), { [id]: 1 });
  assert.deepEqual(rolls, [4, 4]);
  assert.deepEqual(
    rechargeBenefits(spent, rows, "dawn", () => 4),
    {},
  );
});

test("shared counters recharge once and conditions read only the current instance", () => {
  const id = crypto.randomUUID();
  const counter = counterSchema.parse({
    id,
    key: "ruby",
    maximum: "@pb",
    name: { en: "Ruby" },
    recharge: [{ event: "dawn", amount: "1d4" }],
  });
  const benefits = [1, 2].map(() =>
    benefitSchema.parse({
      id: crypto.randomUUID(),
      name: {},
      counter_ids: [id],
      activation: { type: "action" },
    }),
  );
  const passive = benefitSchema.parse({
    id: crypto.randomUUID(),
    name: {},
    condition: 'remaining("ruby") > 0',
    contributions: [{ operation: "add", target: "armor_class", formula: "1" }],
  });
  assert.equal(validateBenefits([...benefits, passive], [], undefined, [counter]), undefined);
  assert.equal(validateBenefits([passive]), "invalid_benefit");
  assert.equal(
    validateBenefits(benefits, [], undefined, [counter, { ...counter, id: crypto.randomUUID() }]),
    "invalid_benefit",
  );
  const path = crypto.randomUUID();
  const key = `${path}/${id}`;
  const spent = { [key]: 3 };
  function evaluate(grant_path: string) {
    const scope = bindCounters(resolveChoices([], {}, 1), [counter], spent, grant_path);
    const entries = applyBenefits(
      [...benefits, { ...passive, activation: { type: "free" } }],
      { id: grant_path, grant_path, kind: "equipment" },
      () => {},
      scope,
    );
    return computeActivatableBenefits(entries, { "@pb": 3 }, spent);
  }
  const rows = evaluate(path);
  assert.deepEqual(
    rows.slice(0, 2).map((row) => row.counters[0]?.spent),
    [3, 3],
  );
  assert.equal(rows[2]?.status, "condition_not_met");
  assert.equal(evaluate(crypto.randomUUID())[2]?.status, "applied");
  let rolls = 0;
  assert.deepEqual(
    rechargeBenefits(spent, rows, "dawn", () => {
      rolls++;
      return 1;
    }),
    { [key]: 2 },
  );
  assert.equal(rolls, 1);
});

test("passive benefits are excluded and special activations track spent uses", () => {
  const base = { name: { en: "Benefit" } };
  const id = crypto.randomUUID();
  assert.equal(
    benefitSchema.safeParse({
      ...base,
      id,
      counter_ids: [id],
    }).success,
    false,
  );
  const entries = applyBenefits(
    [
      benefitSchema.parse({ ...base, id: crypto.randomUUID() }),
      benefitSchema.parse({ ...base, activation: { type: "free" }, id: crypto.randomUUID() }),
      benefitSchema.parse({
        ...base,
        activation: { type: "special" },
        id,
        counter_ids: [id],
      }),
    ],
    { id: crypto.randomUUID(), kind: "species" },
    () => {},
    bindCounters(resolveChoices([], {}, 1), [
      counterSchema.parse({
        id,
        key: "test",
        name: {},
        maximum: "@pb",
        recharge: [{ event: "long_rest" }],
      }),
    ]),
  );
  const spent = { [id]: 2 };
  const rows = computeActivatableBenefits(entries, { "@pb": 3 }, spent);
  assert.equal(rows.length, 2);
  assert.equal(rows[0]?.counters[0]?.maximum, undefined);
  assert.equal(rows[1]?.activation, "special");
  assert.equal(rows[1]?.counters[0]?.maximum, 3);
  assert.deepEqual(
    computeActivatableBenefits(entries, { "@pb": 3 }, { [id]: [false, false, true] })[1]
      ?.counters[0]?.checked,
    [false, false, true],
  );
  assert.equal(computeActivatableBenefits(entries, { "@pb": 4 }, spent)[1]?.counters[0]?.spent, 2);
  assert.equal(
    computeActivatableBenefits(entries, { "@pb": 4 }, spent)[1]?.counters[0]?.maximum,
    4,
  );
  const saved = { [id]: [true, false, true, false, false] };
  assert.deepEqual(
    computeActivatableBenefits(entries, { "@pb": 5 }, saved)[1]?.counters[0]?.checked,
    saved[id],
  );
  const counter = computeActivatableBenefits(entries, { "@pb": 6 }, saved)[1];
  assert.equal(counter?.counters[0]?.checked, undefined);
  assert.equal(counter?.counters[0]?.spent, 2);
  assert.equal(
    validateBenefits([], [], undefined, [
      counterSchema.parse({ id, key: "limit", name: {}, maximum: "@level > 1", recharge: [] }),
    ]),
    "invalid_benefit",
  );
});

test("a benefit can recharge at dawn without a maximum", () => {
  const counter = counterSchema.parse({
    id: crypto.randomUUID(),
    key: "dawn",
    name: {},
    recharge: [{ event: "dawn" }],
  });
  const benefit = benefitSchema.parse({
    activation: { type: "action" },
    id: crypto.randomUUID(),
    name: {},
    counter_ids: [counter.id],
  });
  const entries = applyBenefits(
    [benefit],
    { id: crypto.randomUUID(), kind: "species" },
    () => {},
    bindCounters(resolveChoices([], {}, 1), [counter]),
  );
  const [row] = computeActivatableBenefits(entries, {}, {});
  assert.equal(row?.counters[0]?.recharge[0]?.event, "dawn");
  assert.equal(row?.counters[0]?.maximum, undefined);
  assert.equal(row?.counters[0]?.invalidLimit, false);
});

test("long rest includes short rest but neither resets dawn or non-recharging uses", () => {
  const counters = ["short_rest", "long_rest", "dawn", "none"].map((key) =>
    counterSchema.parse({
      id: crypto.randomUUID(),
      key,
      name: { en: key },
      maximum: "1",
      recharge: key === "none" ? [] : [{ event: key }],
    }),
  );
  const entries = applyBenefits(
    counters.map(({ id, name }) =>
      benefitSchema.parse({ activation: { type: "special" }, counter_ids: [id], id, name }),
    ),
    { id: crypto.randomUUID(), kind: "species" },
    () => {},
    bindCounters(resolveChoices([], {}, 1), counters),
  );
  const spent = Object.fromEntries(entries.map(({ id }) => [id, 1]));
  const rows = computeActivatableBenefits(entries, {}, spent);
  for (const event of ["short_rest", "long_rest", "dawn"] as const) {
    const next = rechargeBenefits(spent, rows, event);
    assert.deepEqual(
      rows.map((row) => next[row.id] ?? 0),
      event === "long_rest" ? [0, 0, 1, 1] : event === "short_rest" ? [0, 1, 1, 1] : [1, 1, 0, 1],
    );
  }
  assert.equal(Object.keys(spent).length, 4);
});

test("recharges use current remaining uses, preserve independent boxes and never stack", () => {
  const id = crypto.randomUUID();
  const counter = counterSchema.parse({
    id,
    key: "example",
    name: {},
    maximum: "5",
    recharge: [
      { amount: "2 - @remaining", condition: "@remaining < 2", event: "initiative" },
      { amount: "1", condition: " ", event: "turn_start" },
      { amount: "@pb", event: "own_turn_start" },
      { condition: "", event: "long_rest" },
    ],
  });
  const benefit = benefitSchema.parse({
    activation: { type: "special" },
    id,
    name: { en: "Example" },
    counter_ids: [id],
  });
  assert.equal(validateBenefits([benefit], [], undefined, [counter]), undefined);
  const entries = applyBenefits(
    [benefit],
    { id: crypto.randomUUID(), kind: "species" },
    () => {},
    bindCounters(resolveChoices([], {}, 1), [counter]),
  );
  const rows = computeActivatableBenefits(entries, { "@pb": 2 }, {});
  const saved = { [id]: [true, false, true, false, true] };
  assert.deepEqual(rechargeBenefits(saved, rows, "turn_start")[id], [
    true,
    false,
    true,
    false,
    false,
  ]);
  assert.deepEqual(rechargeBenefits(saved, rows, "own_turn_start")[id], [
    true,
    false,
    false,
    false,
    false,
  ]);
  assert.deepEqual(saved[id], [true, false, true, false, true]);
  assert.deepEqual(rechargeBenefits(saved, rows, "long_rest"), {});
  for (const used of [0, 1, 2, 3, 4, 5]) {
    assert.equal(rechargeBenefits({ [id]: used }, rows, "initiative")[id], Math.min(used, 3));
  }
  assert.equal(
    validateBenefits([{ ...benefit, condition: "@remaining == 0" }], [], undefined, [counter]),
    "invalid_benefit",
  );
});
test("a missing maximum does not make a conditional recharge unconditional", () => {
  const id = crypto.randomUUID();
  const counter = counterSchema.parse({
    id,
    key: "example",
    name: {},
    ...{
      recharge: [
        { condition: "@remaining == 0", event: "initiative" },
        { amount: "1", event: "dawn" },
      ],
    },
  });
  const benefit = benefitSchema.parse({
    activation: { type: "action" },
    id,
    name: { en: "Example" },
    counter_ids: [id],
  });
  const entries = applyBenefits(
    [benefit],
    { id: crypto.randomUUID(), kind: "species" },
    () => {},
    bindCounters(resolveChoices([], {}, 1), [counter]),
  );
  const rows = computeActivatableBenefits(entries, {}, {});
  const spent = { [id]: 3 };
  assert.deepEqual(rechargeBenefits(spent, rows, "initiative"), spent);
  assert.deepEqual(rechargeBenefits(spent, rows, "dawn"), { [id]: 2 });
});

test("contributions inherit benefit circumstances per language", () => {
  const benefit = benefitSchema.parse({
    activation: { type: "free" },
    circumstance: { en: "In darkness", it: "Al buio" },
    condition: "@darkness",
    contributions: [
      { circumstance: { it: "Solo al buio" }, operation: "advantage", target: "initiative" },
    ],
    id: crypto.randomUUID(),
    name: { en: "Shadow" },
  });
  const origins: unknown[] = [];
  const entries = applyBenefits(
    [benefit],
    { id: crypto.randomUUID(), kind: "species" },
    (_, origin) => origins.push("circumstance" in origin && origin.circumstance),
  );
  assert.deepEqual(origins, [{ en: "In darkness", it: "Solo al buio" }]);
  assert.equal(
    computeActivatableBenefits(entries, { "@darkness": false }, {})[0]?.status,
    "condition_not_met",
  );
  assert.deepEqual(
    computeActivatableBenefits(entries, { "@darkness": true }, {})[0]?.circumstance,
    benefit.circumstance,
  );
});
