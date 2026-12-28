import assert from "node:assert/strict";
import test from "node:test";
import {
  replaceChoices,
  validateReplacementRules,
} from "../src/models/character-sheets/choices/replacements.ts";
import {
  choiceSchema,
  type ReplacementRule,
} from "../src/models/character-sheets/choices/schema.ts";

test("one shared replacement per event, subject to the original choice filters and rule condition", () => {
  const first = crypto.randomUUID(),
    second = crypto.randomUUID();
  const choices = [first, second].map((id, i) =>
    choiceSchema.parse({
      count: i ? 1 : 2,
      id,
      key: i ? "second" : "first",
      name: { en: "Test" },
      sources: [{ enum: "ability", type: "enum", values: ["strength", "wisdom", "dexterity"] }],
    }),
  );
  const rule: ReplacementRule = {
    choice_ids: [first, second],
    condition: "@level >= 2",
    count: 1,
    trigger: "level_up",
  };
  const answers = { [first]: ["strength", "wisdom"], [second]: ["dexterity"] };
  const request = { answers, choices, level: 2, rule, trigger: rule.trigger };
  const replacements = { [first]: ["wisdom", "dexterity"] };
  assert.deepEqual(replaceChoices({ ...request, replacements }), { ...answers, ...replacements });
  assert.equal(
    replaceChoices({ ...request, replacements: { ...replacements, [second]: ["wisdom"] } }),
    undefined,
  );
  assert.equal(replaceChoices({ ...request, replacements: { [second]: ["charisma"] } }), undefined);
  assert.equal(replaceChoices({ ...request, replacements, trigger: "long_rest" }), undefined);
  assert.equal(replaceChoices({ ...request, level: 1, replacements }), undefined);
  assert.equal(validateReplacementRules([rule], choices.slice(1)), "invalid_replacement_rule");
  assert.deepEqual(answers[first], ["strength", "wisdom"]);
});
