import assert from "node:assert/strict";
import test from "node:test";
import { characterSheetSchema } from "../src/models/character-sheets/character-sheet.ts";

//------------------------------------------------------------------------------
// Character Sheet Fixture
//------------------------------------------------------------------------------

const sheet = {
  id: crypto.randomUUID(),
  name: "Aldara",
  source_id: crypto.randomUUID(),
};

test("an incomplete sheet does not invent scores or store derived values", () => {
  const parsed = characterSheetSchema.parse({ ...sheet, armor_class: 15 });
  assert.deepEqual(parsed, {
    ...sheet,
    background_id: null,
    base: [],
    classes: [],
    custom: [],
    shield_equipped: false,
    species_id: null,
  });
  assert.deepEqual(characterSheetSchema.parse(parsed), parsed);
});

test("retains origin references without a catalogue", () => {
  const origins = { background_id: crypto.randomUUID(), species_id: crypto.randomUUID() };
  const parsed = characterSheetSchema.parse({ ...sheet, ...origins });
  assert.equal(parsed.background_id, origins.background_id);
  assert.equal(parsed.species_id, origins.species_id);
});

test("retains class order, levels and optional subclass references without a catalogue", () => {
  const first = { class_id: crypto.randomUUID(), level: 5, subclass_id: crypto.randomUUID() };
  const second = { class_id: crypto.randomUUID(), level: 1 };
  const parsed = characterSheetSchema.parse({ ...sheet, classes: [first, second] });
  assert.deepEqual(parsed.classes, [first, { ...second, subclass_id: null }]);
  for (const level of [0, -1, 1.5]) {
    assert.equal(
      characterSheetSchema.safeParse({ ...sheet, classes: [{ ...first, level }] }).success,
      false,
    );
  }
});

test("base and custom contributions retain their order and limits across a JSON round trip", () => {
  const base = [
    { formula: "16", operation: "set", target: "abilities.dexterity.score" },
    { formula: "20", operation: "set", target: "abilities.strength.score" },
  ];
  const parsed = characterSheetSchema.parse({
    ...sheet,
    base,
    custom: [
      {
        description: "Blessing",
        formula: "2",
        id: crypto.randomUUID(),
        operation: "add",
        target: "armor_class",
      },
      {
        description: "Curse",
        formula: "12",
        id: crypto.randomUUID(),
        operation: "override",
        target: "armor_class",
      },
      {
        formula: "1",
        id: crypto.randomUUID(),
        maximum: "30",
        operation: "add",
        target: "abilities.strength.score",
      },
      {
        formula: "2",
        id: crypto.randomUUID(),
        operation: "add",
        target: "abilities.strength.maximum",
      },
      {
        condition: "@dex >= 16",
        formula: "1",
        id: crypto.randomUUID(),
        operation: "add",
        target: "abilities.dexterity.modifier",
      },
    ],
  });
  assert.deepEqual(parsed.base, base);
  const increase = parsed.custom[2];
  assert.ok(increase?.operation === "add");
  assert.equal(increase.maximum, "30");
  assert.deepEqual(characterSheetSchema.parse(JSON.parse(JSON.stringify(parsed))), parsed);
});

test("only custom contributions require an ID", () => {
  const entry = { formula: "10", operation: "set", target: "armor_class" };
  assert.ok(characterSheetSchema.safeParse({ ...sheet, base: [entry] }).success);
  assert.equal(characterSheetSchema.safeParse({ ...sheet, custom: [entry] }).success, false);
});

test("both lists reject unknown targets", () => {
  for (const target of ["unknown", "abilities.unknown.score", "abilities.strength.unknown"]) {
    const entry = { formula: "1", id: crypto.randomUUID(), operation: "add", target };
    for (const key of ["base", "custom"]) {
      assert.equal(characterSheetSchema.safeParse({ ...sheet, [key]: [entry] }).success, false);
    }
  }
});
