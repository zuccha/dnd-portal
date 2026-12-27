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
    benefitSchema.safeParse({ ...base, id, uses: { maximum: "1", recharge: "long_rest" } }).success,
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
        uses: { maximum: "@pb", recharge: "long_rest" },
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
        uses: { maximum: "@level > 1", recharge: "none" },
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
    uses: { recharge: "dawn" },
  });
  const entries = applyBenefits([benefit], { id: crypto.randomUUID(), kind: "species" }, () => {});
  const [row] = computeActivatableBenefits(entries, {}, {});
  assert.equal(row?.recharge, "dawn");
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
        uses: { maximum: "1", recharge },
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
