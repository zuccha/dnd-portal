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
  const benefit = (value: string) => ({
    activation: { type: "special" },
    contributions: [grant(value), { formula: "1", operation: "add", target: "initiative" }],
    id: crypto.randomUUID(),
    name,
    uses: { maximum: "1", recharge: "long_rest" },
  });
  const catalogue = {
    feat: new Map([
      [a, { choices: [], benefits: benefitListSchema.parse([benefit(b)]) }],
      [
        b,
        {
          benefits: benefitListSchema.parse([
            benefit(a),
            {
              contributions: [
                { formula: "1", operation: "alternative", target: "skills.#training.proficiency" },
              ],
              id: crypto.randomUUID(),
              name,
            },
          ]),
          choices: [
            choiceSchema.parse({
              count: 1,
              enum: "skill",
              id: choice,
              key: "training",
              name,
              type: "enum",
              values: [],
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
  sheet.spent_uses[initial.activatable_benefits[0]!.id] = 1;
  const result = computeCharacterSheet(sheet, catalogue);
  assert.equal(result.skills.stealth.proficiency.value, 1);
  assert.equal(result.skills.insight.proficiency.value, 1);
  assert.equal(result.activatable_benefits.filter((b) => b.spent === 1).length, 1);
  sheet.custom.shift();
  const remaining = computeCharacterSheet(sheet, catalogue);
  assert.equal(remaining.skills.stealth.proficiency.value, 0);
  assert.equal(remaining.skills.insight.proficiency.value, 1);
});

test("origin feat choices reject general feats", () => {
  const id = crypto.randomUUID();
  const choice = choiceSchema.parse({
    count: 1,
    filters: { categories: ["origin"] },
    id,
    key: "versatile",
    kind: "feat",
    name: { en: "Versatile" },
    resource_ids: [],
    type: "resource",
  });
  const feat = new Map([[id, { category: "general" }]]);
  const resolve = () =>
    resolveChoices([choice], { [id]: [id] }, 1, { feat } as unknown as SheetCatalogue).answers[0]
      ?.status;
  assert.equal(resolve(), "invalid");
  feat.set(id, { category: "origin" });
  assert.equal(resolve(), "complete");
});
