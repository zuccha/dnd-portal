import assert from "node:assert/strict";
import test from "node:test";
import { migrateSourceBundleVersion20 } from "../src/models/catalogue/source-bundle-migrations/migrate-source-bundle-version-20.ts";
import { benefitListSchema } from "../src/models/character-sheets/benefit.ts";
import { groupBenefits } from "../src/models/character-sheets/benefits/list.ts";
import { applyBenefits } from "../src/models/character-sheets/benefits/resolve.ts";
import { resolveChoices } from "../src/models/character-sheets/choices/resolve.ts";
import { choiceSchema } from "../src/models/character-sheets/choices/schema.ts";
import { evaluateConditions } from "../src/models/character-sheets/contributions/conditions.ts";
import { validateBenefitList } from "../src/models/character-sheets/validate-benefits.ts";
import { contextualBenefitText } from "../src/models/resources/describe-benefits.ts";

test("benefit text selects the rendering context without changing choice fallbacks", () => {
  const text = "<<In addition, you|You>> gain <<[[#skill|a skill]]|proficiency>><<| now>>.";
  assert.equal(
    contextualBenefitText(text, "description"),
    "In addition, you gain [[#skill|a skill]].",
  );
  assert.equal(contextualBenefitText(text, "benefit"), "You gain proficiency now.");
  assert.equal(contextualBenefitText("<<Also, |>>test", "benefit"), "test");
});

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
  const choices = [
    choiceSchema.parse({
      count: 1,
      id,
      key: "lineage",
      name,
      sources: [{ options: [{ id: option, key: "high", name }], type: "explicit" }],
    }),
  ];
  const benefits = benefitListSchema.parse([
    { id: crypto.randomUUID(), name },
    {
      activation: { type: "special" },
      condition: "@level != 4",
      id: crypto.randomUUID(),
      minimum_level: 3,
      name,
      group: { choice_id: id, option_id: option },
    },
  ]);
  assert.equal(validateBenefitList({ benefits, counters: [], choices }), undefined);
  assert.deepEqual(groupBenefits(benefits, choices), [benefits[0], choices[0]]);
  const benefit = benefits[1]!;
  function active(selected: string[], level: number) {
    const scope = resolveChoices(choices, { [id]: selected }, level);
    const uses = applyBenefits([benefit], { id, kind: "species" }, () => {}, scope);
    return evaluateConditions(uses, { "@level": level })[0]?.status;
  }
  assert.equal(active([], 3), undefined);
  assert.equal(active([option], 2), "condition_not_met");
  assert.equal(active([option], 3), "applied");
  assert.equal(active([option], 4), "condition_not_met");
  assert.equal(validateBenefitList({ benefits, counters: [], choices: [] }), "invalid_benefit");
});
