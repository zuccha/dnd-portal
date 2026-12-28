import assert from "node:assert/strict";
import test from "node:test";
import { migrateSourceBundleVersion20 } from "../src/models/catalogue/source-bundle-migrations/migrate-source-bundle-version-20.ts";
import { benefitListSchema } from "../src/models/character-sheets/benefit.ts";
import { listChoices, orderedEntries } from "../src/models/character-sheets/benefits/list.ts";
import { applyBenefits } from "../src/models/character-sheets/benefits/resolve.ts";
import { resolveChoices } from "../src/models/character-sheets/choices/resolve.ts";
import { evaluateConditions } from "../src/models/character-sheets/contributions/conditions.ts";
import { validateBenefitList } from "../src/models/character-sheets/validate-benefits.ts";

test("version 20 keeps IDs, order and DSL conditions without inferring hierarchy", () => {
  const choice = { id: crypto.randomUUID() };
  const benefit = { condition: "#lineage.high && @level >= 3", id: crypto.randomUUID() };
  const result = migrateSourceBundleVersion20({
    resources: { species: [{ choices: [choice], benefits: [benefit] }] },
  });
  assert.deepEqual(result, {
    bundle_version: 21,
    resources: {
      species: [
        {
          benefits: [
            { type: "choice", value: choice },
            { type: "benefit", value: benefit },
          ],
        },
      ],
    },
  });
});

test("structured option, level and DSL requirements apply together", () => {
  const id = crypto.randomUUID(),
    option = crypto.randomUUID(),
    name = { en: "Example" };
  const entries = benefitListSchema.parse([
    {
      type: "choice",
      value: {
        count: 1,
        id,
        key: "lineage",
        name,
        options: [{ id: option, key: "high", name }],
        type: "explicit",
      },
    },
    { type: "benefit", value: { id: crypto.randomUUID(), name } },
    {
      type: "benefit",
      value: {
        activation: { type: "special" },
        condition: "@level != 4",
        id: crypto.randomUUID(),
        minimum_level: 3,
        name,
        requires_option: { choice_id: id, option_id: option },
      },
    },
  ]);
  assert.equal(validateBenefitList(entries), undefined);
  assert.deepEqual(orderedEntries(entries), [entries[0], entries[2], entries[1]]);
  const last = entries[2]!;
  assert.ok(last.type === "benefit");
  const benefit = last.value;
  function active(selected: string[], level: number) {
    const scope = resolveChoices(listChoices(entries), { [id]: selected }, level);
    const uses = applyBenefits([benefit], { id, kind: "species" }, () => {}, scope);
    return evaluateConditions(uses, { "@level": level })[0]?.status;
  }
  assert.equal(active([], 3), undefined);
  assert.equal(active([option], 2), "condition_not_met");
  assert.equal(active([option], 3), "applied");
  assert.equal(active([option], 4), "condition_not_met");
  assert.equal(validateBenefitList([last]), "invalid_benefit");
});
