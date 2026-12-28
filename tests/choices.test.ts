import assert from "node:assert/strict";
import test from "node:test";
import { benefitSchema } from "../src/models/character-sheets/benefit.ts";
import { applyBenefits } from "../src/models/character-sheets/benefits/resolve.ts";
import { validChoice } from "../src/models/character-sheets/choices/references.ts";
import { resolveChoices } from "../src/models/character-sheets/choices/resolve.ts";
import { choiceSchema } from "../src/models/character-sheets/choices/schema.ts";
import { interpolateChoices } from "../src/models/character-sheets/choices/text.ts";
import { validateBenefits } from "../src/models/character-sheets/validate-benefits.ts";

//------------------------------------------------------------------------------
// Test Origins
//------------------------------------------------------------------------------

const source = { id: crypto.randomUUID(), kind: "species" } as const;
const name = { en: "Example" };

test("multiple skill selections expand independently with their origin", () => {
  const choice = choiceSchema.parse({
    count: 2,
    enum: "skill",
    id: crypto.randomUUID(),
    key: "training",
    name,
    type: "enum",
    values: [],
  });
  const benefit = benefitSchema.parse({
    contributions: [
      { formula: "1", operation: "alternative", target: "skills.#training.proficiency" },
    ],
    id: crypto.randomUUID(),
    name,
  });
  assert.equal(validateBenefits([benefit], [choice]), undefined);
  assert.equal(validateBenefits([benefit], []), "invalid_benefit");
  const scope = resolveChoices([choice], { [choice.id]: ["insight", "perception"] }, 1);
  const applied: string[] = [];
  applyBenefits(
    [benefit],
    source,
    (entry, origin) => {
      assert.ok("choice_id" in origin);
      assert.equal(origin.choice_id, choice.id);
      assert.equal(origin.option_id, entry.target.split(".")[1]);
      applied.push(entry.target);
    },
    scope,
  );
  assert.deepEqual(applied, ["skills.insight.proficiency", "skills.perception.proficiency"]);
});

test("choice references are scoped and invalid answers do not grant effects", () => {
  const damage = crypto.randomUUID(),
    id = crypto.randomUUID(),
    option = crypto.randomUUID();
  const choice = choiceSchema.parse({
    count: 1,
    fields: [
      { key: "damage", kind: "damage_type", name, type: "resource" },
      { key: "bonus", name, type: "number" },
    ],
    id,
    key: "ancestry",
    name,
    options: [{ id: option, key: "red", name, values: { bonus: 2, damage } }],
    type: "explicit",
  });
  const next = choiceSchema.parse({
    condition: "#ancestry.red && @level >= 3",
    count: 1,
    enum: "ability",
    id: crypto.randomUUID(),
    key: "ability",
    name,
    type: "enum",
    values: [],
  });
  assert.equal(validChoice(next, []), false);
  assert.equal(validChoice(next, [choice]), true);
  const benefit = benefitSchema.parse({
    activation: { type: "special" },
    contributions: [
      { operation: "resistance", target: "damage_defenses", value: "#ancestry:damage" },
      { formula: "#ancestry:bonus", operation: "add", target: "armor_class" },
    ],
    description: { it: "1d10 danni [[#ancestry:damage|del tipo scelto]]" },
    id: crypto.randomUUID(),
    name,
  });
  assert.equal(validateBenefits([benefit], [choice]), undefined);
  const scope = resolveChoices([choice, next], { [id]: [option] }, 3);
  assert.equal(scope.answers[1]?.status, "incomplete");
  const values: string[] = [];
  const [active] = applyBenefits(
    [benefit],
    source,
    (entry) => {
      if ("value" in entry) values.push(entry.value);
      else if ("formula" in entry) values.push(entry.formula);
    },
    scope,
  );
  assert.ok(active);
  const text = active.description["it"]!;
  const context = {
    answers: active.choices,
    enumLabel: () => undefined,
    lang: "it",
    resource: (kind: string, id: string) => `[[${kind}:${id}:da Fuoco]]`,
  };
  assert.equal(interpolateChoices(text, context), `1d10 danni [[damage_type:${damage}:da Fuoco]]`);
  assert.equal(interpolateChoices(text), "1d10 danni del tipo scelto");
  assert.equal(interpolateChoices("[[#ancestry]] + [[#ancestry:bonus]]", context), "Example + 2");
  assert.equal(interpolateChoices("[[spell:abc]] [[#unknown]]", context), "[[spell:abc]] ");
  assert.deepEqual(values, [damage, "(2)"]);
  const invalid = resolveChoices([choice, next], { [id]: [crypto.randomUUID()] }, 3);
  assert.deepEqual(
    invalid.answers.map((a) => a.status),
    ["invalid", "inactive"],
  );
  assert.equal(
    interpolateChoices(text, { ...context, answers: invalid.answers }),
    "1d10 danni del tipo scelto",
  );
  assert.equal(invalid.bindings.get("#ancestry:damage")?.length, 0);
});
