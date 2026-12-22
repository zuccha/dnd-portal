import assert from "node:assert/strict";
import test from "node:test";
import { characterSheetSchema } from "../src/models/character-sheets/character-sheet.ts";
import { computeCharacterSheet } from "../src/models/character-sheets/computed-character-sheet.ts";

//------------------------------------------------------------------------------
// Sheet Fixture
//------------------------------------------------------------------------------

const sheet = characterSheetSchema.parse({
  base: [
    { formula: "19", operation: "set", target: "abilities.dexterity.score" },
    { formula: "9", operation: "set", target: "abilities.wisdom.score" },
  ],
  id: crypto.randomUUID(),
  name: "Aldara",
  source_id: crypto.randomUUID(),
});

test("an empty sheet starts with neutral ability scores and unarmored AC", () => {
  const result = computeCharacterSheet({ ...sheet, base: [] });
  for (const ability of Object.values(result.abilities)) {
    assert.equal(ability.score.value, 10);
    assert.equal(ability.maximum.value, 20);
    assert.equal(ability.modifier.value, 0);
  }
  assert.equal(result.armor_class.value, 10);
});

test("equipping a shield adds two to AC without persisting extra contributions", () => {
  const equipped = characterSheetSchema.parse(
    JSON.parse(JSON.stringify({ ...sheet, shield_equipped: true })),
  );
  assert.equal(computeCharacterSheet(equipped).armor_class.value, 16);
  assert.equal(
    computeCharacterSheet({ ...equipped, shield_equipped: false }).armor_class.value,
    14,
  );
  assert.deepEqual(equipped.custom, []);
});

test("base scores replace defaults before calculating modifiers and AC", () => {
  const result = computeCharacterSheet(sheet);
  assert.equal(result.abilities.wisdom.modifier.value, -1);
  assert.equal(result.abilities.dexterity.score.value, 19);
  assert.equal(result.armor_class.value, 14);
  assert.equal(result.armor_class.contributions[0]?.origin.kind, "default");
  assert.deepEqual(
    result.abilities.dexterity.score.contributions.map(({ origin, status }) => [
      origin.kind,
      status,
    ]),
    [
      ["default", "superseded"],
      ["base", "applied"],
    ],
  );
});

test("resolves score caps before modifiers and AC without mutating stored contributions", () => {
  const input = characterSheetSchema.parse({
    ...sheet,
    custom: [
      { formula: "2", id: crypto.randomUUID(), operation: "add", target: "armor_class" },
      {
        formula: "4",
        id: crypto.randomUUID(),
        operation: "add",
        target: "abilities.dexterity.score",
      },
      {
        formula: "2",
        id: crypto.randomUUID(),
        operation: "add",
        target: "abilities.dexterity.maximum",
      },
    ],
  });
  const before = structuredClone(input);
  const result = computeCharacterSheet(input);
  assert.deepEqual(input, before);
  assert.equal(result.abilities.dexterity.maximum.value, 22);
  assert.equal(result.abilities.dexterity.score.value, 22);
  assert.equal(result.abilities.dexterity.modifier.value, 6);
  assert.equal(result.armor_class.value, 18);
  assert.deepEqual(result.armor_class.contributions[1]?.origin, {
    id: input.custom[0]?.id,
    kind: "custom",
  });
});

test("tracks dependencies in conditions and explicit limits", () => {
  const input = characterSheetSchema.parse({
    ...sheet,
    custom: [
      {
        condition: "@wis_mod == -1",
        formula: "6",
        id: crypto.randomUUID(),
        maximum: "@str",
        operation: "add",
        target: "abilities.dexterity.score",
      },
      {
        formula: "22",
        id: crypto.randomUUID(),
        operation: "set",
        target: "abilities.strength.score",
      },
    ],
  });
  assert.equal(computeCharacterSheet(input).armor_class.value, 16);
});

test("reports invalid formulas while retaining valid overrides", () => {
  const input = characterSheetSchema.parse({
    ...sheet,
    custom: [
      {
        formula: "@unknown",
        id: crypto.randomUUID(),
        operation: "add",
        target: "abilities.dexterity.score",
      },
      { formula: "12", id: crypto.randomUUID(), operation: "override", target: "armor_class" },
    ],
  });
  const result = computeCharacterSheet(input);
  assert.equal(result.abilities.dexterity.score.contributions.at(-1)?.status, "error");
  assert.equal(result.armor_class.value, 12);
});

test("detects cycles across custom and default formulas", () => {
  const input = characterSheetSchema.parse({
    ...sheet,
    custom: [
      {
        formula: "@ac",
        id: crypto.randomUUID(),
        operation: "add",
        target: "abilities.dexterity.score",
      },
    ],
  });
  assert.throws(
    () => computeCharacterSheet(input),
    /Circular dependency: (@\w+) -> @\w+ -> @\w+ -> \1/,
  );
});
