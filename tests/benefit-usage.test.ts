import assert from "node:assert/strict";
import test from "node:test";
import { benefitSchema } from "../src/models/character-sheets/benefit.ts";
import { applyBenefits } from "../src/models/character-sheets/benefits/resolve.ts";
import {
  computeActivatableBenefits,
  rechargeBenefits,
} from "../src/models/character-sheets/benefits/usage.ts";
import { validateBenefits } from "../src/models/character-sheets/validate-benefits.ts";

test("passive benefits are excluded and special activations track spent uses", () => {
  const base = { name: { en: "Benefit" } };
  const id = crypto.randomUUID();
  assert.equal(
    benefitSchema.safeParse({
      ...base,
      id,
      uses: { maximum: "1", recharge: [{ event: "long_rest" }] },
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
        uses: { maximum: "@pb", recharge: [{ event: "long_rest" }] },
      }),
    ],
    { id: crypto.randomUUID(), kind: "species" },
    () => {},
  );
  const spent = { [id]: 2 };
  const rows = computeActivatableBenefits(entries, { "@pb": 3 }, spent);
  assert.equal(rows.length, 2);
  assert.equal(rows[0]?.maximum, undefined);
  assert.equal(rows[1]?.activation, "special");
  assert.equal(rows[1]?.maximum, 3);
  assert.deepEqual(
    computeActivatableBenefits(entries, { "@pb": 3 }, { [id]: [false, false, true] })[1]?.checked,
    [false, false, true],
  );
  assert.equal(computeActivatableBenefits(entries, { "@pb": 4 }, spent)[1]?.spent, 2);
  assert.equal(computeActivatableBenefits(entries, { "@pb": 4 }, spent)[1]?.maximum, 4);
  const saved = { [id]: [true, false, true, false, false] };
  assert.deepEqual(computeActivatableBenefits(entries, { "@pb": 5 }, saved)[1]?.checked, saved[id]);
  const counter = computeActivatableBenefits(entries, { "@pb": 6 }, saved)[1];
  assert.equal(counter?.checked, undefined);
  assert.equal(counter?.spent, 2);
  assert.equal(
    validateBenefits([
      benefitSchema.parse({
        ...base,
        activation: { type: "special" },
        id,
        uses: { maximum: "@level > 1", recharge: [] },
      }),
    ]),
    "invalid_benefit",
  );
});

test("a benefit can recharge at dawn without a maximum", () => {
  const benefit = benefitSchema.parse({
    activation: { type: "action" },
    id: crypto.randomUUID(),
    name: { en: "Benefit" },
    uses: { recharge: [{ event: "dawn" }] },
  });
  const entries = applyBenefits([benefit], { id: crypto.randomUUID(), kind: "species" }, () => {});
  const [row] = computeActivatableBenefits(entries, {}, {});
  assert.equal(row?.recharge[0]?.event, "dawn");
  assert.equal(row?.maximum, undefined);
  assert.equal(row?.invalidLimit, false);
});

test("long rest includes short rest but neither resets dawn or non-recharging uses", () => {
  const entries = applyBenefits(
    (["short_rest", "long_rest", "dawn", "none"] as const).map((recharge) =>
      benefitSchema.parse({
        activation: { type: "special" },
        id: crypto.randomUUID(),
        name: { en: recharge },
        uses: { maximum: "1", recharge: recharge === "none" ? [] : [{ event: recharge }] },
      }),
    ),
    { id: crypto.randomUUID(), kind: "species" },
    () => {},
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
  const benefit = benefitSchema.parse({
    activation: { type: "special" },
    id,
    name: { en: "Example" },
    uses: {
      maximum: "5",
      recharge: [
        { amount: "2 - @remaining", condition: "@remaining < 2", event: "initiative" },
        { amount: "1", condition: " ", event: "turn_start" },
        { amount: "@pb", event: "own_turn_start" },
        { condition: "", event: "long_rest" },
      ],
    },
  });
  assert.equal(validateBenefits([benefit]), undefined);
  const entries = applyBenefits([benefit], { id: crypto.randomUUID(), kind: "species" }, () => {});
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
  assert.equal(validateBenefits([{ ...benefit, condition: "@remaining == 0" }]), "invalid_benefit");
});
test("a missing maximum does not make a conditional recharge unconditional", () => {
  const id = crypto.randomUUID();
  const benefit = benefitSchema.parse({
    activation: { type: "action" },
    id,
    name: { en: "Example" },
    uses: {
      recharge: [
        { condition: "@remaining == 0", event: "initiative" },
        { amount: "1", event: "dawn" },
      ],
    },
  });
  const entries = applyBenefits([benefit], { id: crypto.randomUUID(), kind: "species" }, () => {});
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
