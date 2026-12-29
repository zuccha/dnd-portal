import assert from "node:assert/strict";
import test from "node:test";
import { groupContributionTargets } from "../src/app/body/resource-modules/benefits/use-contribution-targets.ts";
import { applyBenefits } from "../src/models/character-sheets/benefits/resolve.ts";
import { contributionWithTargetSchema } from "../src/models/character-sheets/character-sheet.ts";
import {
  contributionTargets,
  operationsFor,
  withOperation,
  withTarget,
} from "../src/models/character-sheets/contributions/targets.ts";
import { statistics } from "../src/models/character-sheets/statistics/definitions.ts";
import { isValidFormula } from "../src/models/character-sheets/validate-benefits.ts";

test("every contribution target has exactly one path in the editor", () => {
  const groups = groupContributionTargets("it", (key) => key);
  const targets = groups.flatMap((group) =>
    group.items.flatMap((item) => item.fields.map((field) => field.value)),
  );
  assert.deepEqual(targets.sort(), [...contributionTargets].sort());
  assert(targets.includes("initiative"));
});

test("every editor operation produces a valid contribution after resource selection", () => {
  for (const target of contributionTargets) {
    const draft = withTarget({ formula: "1", operation: "add", target: "armor_class" }, target);
    assert.equal(draft.target, target);
    if (
      draft.target === "proficiencies.armor_text" ||
      draft.target === "proficiencies.weapon_text"
    ) {
      assert(!contributionWithTargetSchema.safeParse(draft).success);
      draft.value = { it: "Competenza di prova" };
    }
    if (draft.target === "spells") draft.value.spell_id = crypto.randomUUID();
    const entry =
      "value" in draft && !draft.value
        ? contributionWithTargetSchema.parse({ ...draft, value: crypto.randomUUID() })
        : draft;
    for (const operation of operationsFor(target)) {
      const next = withOperation(entry, operation);
      assert.equal(next.operation, operation);
      assert.equal(next.target, target);
      assert(contributionWithTargetSchema.safeParse(next).success, `${target}: ${operation}`);
    }
  }
});

test("statistic references are unique and defaults and limits compile", () => {
  const variables = new Set<string>();
  for (const definition of Object.values(statistics)) {
    assert(!variables.has(definition.variable), definition.variable);
    variables.add(definition.variable);
    assert(isValidFormula(definition.default, "number"), definition.variable);
    assert(isValidFormula(definition.maximum, "number"), definition.variable);
  }
});

test("benefits combine conditions without mutating the source and preserve both IDs", () => {
  const source = { id: crypto.randomUUID(), kind: "species" } as const;
  const id = crypto.randomUUID();
  const entry = {
    condition: "@dex > 10",
    formula: "2",
    operation: "add",
    target: "initiative",
  } as const;
  let count = 0;
  applyBenefits(
    [
      {
        condition: "@level > 1",
        contributions: [entry],
        description: {},
        id,
        name: { en: "Test" },
      },
    ],
    source,
    (contribution, origin) => {
      count++;
      assert.deepEqual(origin, { ...source, benefit_id: id });
      assert.equal(contribution.condition, "(@level > 1) && (@dex > 10)");
    },
  );
  assert.equal(count, 1);
  assert.equal(entry.condition, "@dex > 10");
});
