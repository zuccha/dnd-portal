import assert from "node:assert/strict";
import test from "node:test";
import { benefitSchema } from "../src/models/character-sheets/benefit.ts";
import { bindCounters } from "../src/models/character-sheets/benefits/counters.ts";
import { applyBenefits } from "../src/models/character-sheets/benefits/resolve.ts";
import { computeActivatableBenefits } from "../src/models/character-sheets/benefits/usage.ts";
import { validChoice } from "../src/models/character-sheets/choices/references.ts";
import { resolveChoices } from "../src/models/character-sheets/choices/resolve.ts";
import { choiceSchema } from "../src/models/character-sheets/choices/schema.ts";
import { interpolateChoices } from "../src/models/character-sheets/choices/text.ts";
import {
  computeSpells,
  spellGrantSchema,
  type SpellContribution,
} from "../src/models/character-sheets/contributions/spells.ts";
import { validateBenefits } from "../src/models/character-sheets/validate-benefits.ts";
import type { ContributionOrigin } from "../src/models/character-sheets/contribution.ts";

//------------------------------------------------------------------------------
// Test Origins
//------------------------------------------------------------------------------

const source = { id: crypto.randomUUID(), kind: "species" } as const;
const name = { en: "Example" };

test("item spells use proficiency alone or each available casting ability", () => {
  const item = {
    operation: "grant",
    origin: { id: crypto.randomUUID(), kind: "equipment" },
    target: "spells",
    value: { casting: "spellcasting", spell_id: crypto.randomUUID() },
  } as const;
  const values = { "@int_mod": 4, "@pb": 3, "@wis_mod": 2 };
  assert.deepEqual(computeSpells([item], values)[0]?.casting_options, [
    { ability: undefined, attack_bonus: 3, save_dc: 11 },
  ]);
  const grants = (["intelligence", "wisdom", "wisdom"] as const).map((ability) => ({
    ...item,
    origin: source,
    value: { ability, spell_id: crypto.randomUUID() },
  }));
  assert.deepEqual(computeSpells([item, ...grants], values)[0]?.casting_options, [
    { ability: "intelligence", attack_bonus: 7, save_dc: 15 },
    { ability: "wisdom", attack_bonus: 5, save_dc: 13 },
  ]);
});

test("fixed item spells require a DC or attack bonus and preserve localized notes", () => {
  const base = { casting: "fixed", spell_id: crypto.randomUUID() };
  assert.equal(spellGrantSchema.safeParse(base).success, false);
  const notes = { en: "Only on yourself.", it: "Solo su se stesso." };
  for (const fixed of [{ save_dc: 13 }, { attack_bonus: 0 }, { attack_bonus: 5, save_dc: 13 }]) {
    const value = spellGrantSchema.parse({ ...base, ...fixed, notes });
    const [spell] = computeSpells(
      [{ operation: "grant", origin: source, target: "spells", value }],
      { "@pb": 4 },
    );
    assert.deepEqual(spell?.notes, notes);
    assert.deepEqual(spell?.casting_options, [
      { ability: undefined, attack_bonus: value.attack_bonus, save_dc: value.save_dc },
    ]);
  }
});

test("a choice can replace a linked default without leaving trailing brackets", () => {
  const fallback = `[[spell:${crypto.randomUUID()}:Prestidigitation]]`;
  const text = `You know [[#cantrip|${fallback}]].`;
  assert.equal(interpolateChoices(text), `You know ${fallback}.`);
  const id = crypto.randomUUID();
  const spell = crypto.randomUUID();
  const choice = choiceSchema.parse({
    count: 1,
    id,
    key: "cantrip",
    name,
    sources: [{ kind: "spell", resource_ids: [], type: "resource" }],
  });
  const link = `[[spell:${spell}:Light]]`;
  const context = {
    answers: [{ choice, selected: [spell], status: "complete" as const }],
    enumLabel: () => undefined,
    lang: "en",
    resource: () => link,
  };
  assert.equal(interpolateChoices(text, context), `You know ${link}.`);
  assert.equal(
    interpolateChoices(text, { ...context, preserveSelection: "cantrip" }),
    "You know [[#cantrip]].",
  );
});

test("spell grants keep their casting ability, level gate and shared benefit counter", () => {
  const choice = choiceSchema.parse({
    count: 1,
    id: crypto.randomUUID(),
    key: "casting",
    name,
    sources: [{ enum: "ability", type: "enum", values: [] }],
  });
  const counter = {
    id: crypto.randomUUID(),
    key: "casting",
    maximum: "1",
    name,
    recharge: [{ event: "long_rest" as const }],
  };
  const benefit = benefitSchema.parse({
    activation: { type: "special" },
    condition: "@level >= 3",
    contributions: [crypto.randomUUID(), crypto.randomUUID()].map((spell_id) => ({
      operation: "grant",
      target: "spells",
      value: { ability: "#casting", cast_without_slots: true, spell_id },
    })),
    id: crypto.randomUUID(),
    name,
    counter_ids: [counter.id],
  });
  assert.equal(validateBenefits([benefit], [], undefined, [counter]), "invalid_benefit");
  assert.equal(validateBenefits([benefit], [choice], undefined, [counter]), undefined);
  const grants: (SpellContribution & { origin: ContributionOrigin })[] = [];
  const active = applyBenefits(
    [benefit],
    source,
    (entry, origin) => {
      if (entry.target === "spells") grants.push({ ...entry, origin });
    },
    bindCounters(resolveChoices([choice], { [choice.id]: ["constitution"] }, 3), [counter]),
  );
  assert.equal(computeSpells(grants, { "@level": 2 }).length, 0);
  const spells = computeSpells(grants, { "@level": 3 });
  assert.equal(spells.length, 2);
  const counters = computeActivatableBenefits(active, { "@level": 3 }, { [counter.id]: 1 });
  assert.equal(counters.length, 1);
  assert.equal(counters[0]?.counters[0]?.spent, 1);
  for (const spell of spells) {
    assert.equal(spell.ability, "constitution");
    assert.equal(spell.cast_with_slots, true);
    assert.equal(spell.cast_without_slots, true);
    assert.ok("benefit_id" in spell.origin && spell.origin.benefit_id === counters[0]?.id);
  }
});

test("multiple skill selections expand independently with their origin", () => {
  const choice = choiceSchema.parse({
    count: 2,
    id: crypto.randomUUID(),
    key: "training",
    name,
    sources: [{ enum: "skill", type: "enum", values: [] }],
  });
  const benefit = benefitSchema.parse({
    contributions: [
      { formula: "1", operation: "set_base_if_better", target: "skills.#training.proficiency" },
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
    id,
    key: "ancestry",
    name,
    sources: [
      {
        fields: [
          { key: "damage", kind: "damage_type", name, type: "resource" },
          { key: "bonus", name, type: "number" },
        ],
        options: [{ id: option, key: "red", name, values: { bonus: 2, damage } }],
        type: "explicit",
      },
    ],
  });
  const next = choiceSchema.parse({
    condition: "#ancestry.red && @level >= 3",
    count: 1,
    id: crypto.randomUUID(),
    key: "ability",
    name,
    sources: [{ enum: "ability", type: "enum", values: [] }],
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
      if ("value" in entry && typeof entry.value === "string") values.push(entry.value);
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

test("named and unnamed sources keep their meaning across reordering", () => {
  const id = crypto.randomUUID(),
    option = crypto.randomUUID();
  const named = {
    fields: [{ key: "bonus", name, type: "number" }],
    key: "dragon",
    options: [{ id: option, key: "red", name, values: { bonus: 4 } }],
    type: "explicit",
  };
  const unnamed = { enum: "skill", type: "enum", values: [] };
  const base = { count: 1, id, key: "ancestry", name };
  for (const sources of [
    [named, unnamed],
    [unnamed, named],
  ]) {
    const choice = choiceSchema.parse({ ...base, sources });
    const next = choiceSchema.parse({
      ...base,
      id: crypto.randomUUID(),
      key: "next",
      sources: [unnamed],
      condition: "#ancestry/dragon.red && #ancestry/dragon:bonus/2 == 2",
    });
    assert(validChoice(next, [choice]));
    const scope = resolveChoices([choice, next], { [id]: [`dragon/${option}`] }, 1);
    assert.equal(scope.answers[1]?.status, "incomplete");
    assert.deepEqual(scope.bindings.get("#ancestry"), []);
    assert.equal(scope.formulas.get("#ancestry/dragon.red"), true);
    const context = { answers: scope.answers, enumLabel: () => "", lang: "en", resource: () => "" };
    assert.equal(
      interpolateChoices(
        "[[#ancestry|None]] [[#ancestry/dragon]] [[#ancestry/dragon:bonus]]",
        context,
      ),
      "None Example 4",
    );
    assert.equal(
      resolveChoices([choice], { [id]: ["stealth"] }, 1).bindings.get("#ancestry")?.[0]?.value,
      "stealth",
    );
  }
  assert(!choiceSchema.safeParse({ ...base, sources: [unnamed, unnamed] }).success);
  assert(!choiceSchema.safeParse({ ...base, sources: [named, named] }).success);
  const onlyNamed = choiceSchema.parse({ ...base, sources: [named] });
  assert.equal(resolveChoices([onlyNamed], { [id]: [option] }, 1).answers[0]?.status, "invalid");
});
