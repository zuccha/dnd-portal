import assert from "node:assert/strict";
import test from "node:test";
import { benefitSchema } from "../src/models/character-sheets/benefit.ts";
import { initialUses } from "../src/models/character-sheets/benefits/initial-uses.ts";
import { characterSheetSchema } from "../src/models/character-sheets/character-sheet.ts";
import { computeCharacterSheet } from "../src/models/character-sheets/computed-character-sheet.ts";
import { mergeInventoryItems } from "../src/models/character-sheets/inventory.ts";
import {
  equipmentSelfReferences,
  validateBenefitList,
} from "../src/models/character-sheets/validate-benefits.ts";

//------------------------------------------------------------------------------
// Sheet Fixture
//------------------------------------------------------------------------------

const sheet = characterSheetSchema.parse({
  base: [
    { formula: "19", operation: "set_base", target: "abilities.dexterity.score" },
    { formula: "9", operation: "set_base", target: "abilities.wisdom.score" },
  ],
  id: crypto.randomUUID(),
  name: "Aldara",
  source_id: crypto.randomUUID(),
});

test("speed exemptions respect conditions and revocations without clearing other penalties", () => {
  const equipment_id = crypto.randomUUID();
  const armor = {
    armor_class_modifier: 0,
    base_armor_class: 16,
    kind: "armor",
    required_str: 15,
    type: "heavy",
  };
  const catalogue = { armor: new Map([[equipment_id, armor]]) } as unknown as Parameters<
    typeof computeCharacterSheet
  >[1];
  const input = characterSheetSchema.parse({
    ...sheet,
    base: [
      { formula: "12m", operation: "set_base", target: "speed.walk" },
      { formula: "-1m", operation: "add", target: "speed.walk" },
      {
        condition: "@ignore_encumbrance_penalty",
        operation: "grant",
        target: "speed.ignore_armor_penalty",
      },
    ],
    inventory: { items: [{ equipment_id, equipped: true, id: crypto.randomUUID() }] },
  });
  const speed = () => computeCharacterSheet(input, catalogue).speed;
  assert.equal(speed().ignore_encumbrance_penalty.value, false);
  assert.equal(speed().walk.value, 800);
  input.base.push({ operation: "grant", target: "speed.ignore_encumbrance_penalty" });
  assert.equal(speed().walk.value, 1100);
  input.custom.push({
    description: "",
    id: crypto.randomUUID(),
    operation: "revoke",
    target: "speed.ignore_armor_penalty",
  });
  assert.equal(speed().walk.value, 800);
  assert.equal(speed().ignore_encumbrance_penalty.value, true);
  assert.equal(speed().ignore_armor_penalty.contributions.at(-1)?.origin.kind, "custom");
});

test("background contributions follow the active background and preserve expertise", () => {
  const id = crypto.randomUUID();
  const feat = crypto.randomUUID();
  const tool = crypto.randomUUID();
  const catalogue = {
    background: new Map([
      [
        id,
        {
          ability_scores: ["strength", "dexterity", "constitution"],
          feat_id: feat,
          skill_proficiencies: ["athletics", "intimidation"],
          starting_equipment: [],
          tool_proficiency_id: tool,
        },
      ],
    ]),
    feat: new Map([[feat, { benefits: [], choices: [] }]]),
    tool: new Map(),
  } as unknown as Parameters<typeof computeCharacterSheet>[1];
  const character = characterSheetSchema.parse({
    ...sheet,
    background: { ability_increases: { dexterity: 2, strength: 1 }, equipment_indices: [0], id },
    base: [
      ...sheet.base,
      { formula: "2", operation: "set_base_if_better", target: "skills.athletics.proficiency" },
    ],
  });
  const active = computeCharacterSheet(character, catalogue);
  assert.equal(active.abilities.dexterity.score.value, 20);
  assert.equal(active.abilities.strength.score.value, 11);
  assert.equal(active.skills.athletics.proficiency.value, 2);
  assert.equal(active.skills.intimidation.proficiency.value, 1);
  assert.equal(active.feats[0]?.id, feat);
  assert.equal(active.proficiencies.tools[0]?.value, tool);

  const removed = computeCharacterSheet({ ...character, background: null }, catalogue);
  assert.equal(removed.abilities.dexterity.score.value, 19);
  assert.equal(removed.skills.athletics.proficiency.value, 2);
  assert.equal(removed.skills.intimidation.proficiency.value, 0);
  assert.deepEqual(removed.feats, []);
  assert.deepEqual(removed.proficiencies.tools, []);
});

test("abstract background tools grant only a concrete child of the requested category", () => {
  const id = crypto.randomUUID();
  const category = crypto.randomUUID();
  const selected = crypto.randomUUID();
  const unrelated = crypto.randomUUID();
  const catalogue = {
    background: new Map([
      [
        id,
        {
          ability_scores: [],
          skill_proficiencies: [],
          starting_equipment: [],
          tool_proficiency_id: category,
        },
      ],
    ]),
    tool: new Map([
      [category, { id: category, is_abstract: true, parent_id: null }],
      [selected, { id: selected, is_abstract: false, parent_id: category }],
      [unrelated, { id: unrelated, is_abstract: false, parent_id: null }],
    ]),
  } as unknown as Parameters<typeof computeCharacterSheet>[1];
  const resolve = (tool_variant_id?: string) =>
    computeCharacterSheet(
      characterSheetSchema.parse({ ...sheet, background: { id, tool_variant_id } }),
      catalogue,
    );
  for (const choice of [undefined, category, unrelated, crypto.randomUUID()]) {
    assert.deepEqual(resolve(choice).proficiencies.tools, []);
    assert.deepEqual(resolve(choice).choice_issues, [{ kind: "tool", origin: "background" }]);
  }
  const result = resolve(selected);
  assert.equal(result.background_tool_variant_id, selected);
  assert.deepEqual(result.choice_issues, []);
  assert.deepEqual(
    result.proficiencies.tools.map((tool) => tool.value),
    [selected],
  );
});

test("an empty sheet starts with neutral ability scores and unarmored AC", () => {
  const result = computeCharacterSheet({ ...sheet, base: [] });
  for (const ability of Object.values(result.abilities)) {
    assert.equal(ability.score.value, 10);
    assert.equal(ability.maximum.value, 20);
    assert.equal(ability.modifier.value, 0);
  }
  assert.equal(result.armor_class.value, 10);
  assert.deepEqual(result.classes, []);
  assert.equal(result.level, 0);
  assert.equal(result.hit_points.maximum.value, 0);
});

test("initiative starts at the Dexterity modifier and accepts independent bonuses", () => {
  assert.equal(computeCharacterSheet(sheet).initiative.value, 4);
  const result = computeCharacterSheet({
    ...sheet,
    base: [
      ...sheet.base,
      { formula: "2", operation: "add", target: "initiative" },
      { formula: "@initiative", operation: "set_base", target: "armor_class" },
    ],
  });
  assert.equal(result.initiative.value, 6);
  assert.equal(result.abilities.dexterity.modifier.value, 4);
  assert.equal(result.armor_class.value, 6);
});

test("roll effects preserve dice order and do not change dependent numeric values", () => {
  const target = "skills.perception.modifier";
  const result = computeCharacterSheet(
    characterSheetSchema.parse({
      ...sheet,
      base: [
        ...sheet.base,
        { operation: "advantage", target },
        { formula: "1d4", operation: "add_dice", target },
        { condition: "@dex > 10", formula: "2d6", operation: "add_dice", target },
        { formula: "1d4", operation: "subtract_dice", target },
        { condition: "false", operation: "disadvantage", target },
        { operation: "disadvantage", target: "initiative" },
      ],
    }),
  );
  const perception = result.skills.perception;
  assert.equal(perception.modifier.advantage, "advantage");
  assert.equal(perception.modifier.dice, "+ 1d4 + 2d6 - 1d4");
  assert.equal(perception.modifier.value, -1);
  assert.equal(perception.passive.value, 9);
  assert.equal(perception.passive.dice, "");
  assert.equal(result.initiative.advantage, "disadvantage");
});

test("opposing roll effects cancel regardless of count and retain their origins", () => {
  const target = "abilities.strength.save";
  const result = computeCharacterSheet(
    characterSheetSchema.parse({
      ...sheet,
      base: [
        { operation: "advantage", target },
        { operation: "advantage", target },
      ],
      custom: [{ id: crypto.randomUUID(), operation: "disadvantage", target }],
    }),
  );
  const save = result.abilities.strength.save;
  assert.equal(save.advantage, undefined);
  assert.deepEqual(
    save.contributions.map((entry) => entry.origin.kind),
    ["default", "base", "base", "custom"],
  );
});

test("roll effects require a rollable target and unsigned dice notation", () => {
  for (const entry of [
    { operation: "advantage", target: "armor_class" },
    { operation: "disadvantage", target: "skills.insight.passive" },
    { formula: "1d6", operation: "add_dice", target: "hit_points.maximum" },
    { formula: "-1d4", operation: "subtract_dice", target: "initiative" },
    { formula: "0d6", operation: "add_dice", target: "abilities.wisdom.modifier" },
  ]) {
    assert.equal(characterSheetSchema.safeParse({ ...sheet, base: [entry] }).success, false);
  }
});

test("manual maxima distinguish absent equipment benefits from spent uses", () => {
  const equipment_id = crypto.randomUUID();
  const id = crypto.randomUUID();
  const data = {
    benefits: [
      benefitSchema.parse({
        activation: { type: "bonus_action" },
        counter_ids: [id],
        id: crypto.randomUUID(),
        name: { en: "Bead" },
      }),
    ],
    choices: [],
    counters: [
      {
        id,
        key: "bead",
        maximum: "manual",
        name: { en: "Beads" },
        recharge: [{ event: "dawn" as const }],
      },
    ],
  };
  assert.equal(validateBenefitList(data, equipmentSelfReferences), undefined);
  assert.equal(validateBenefitList(data), "invalid_benefit");
  const catalogue = {
    item: new Map([[equipment_id, { ...data, kind: "item" }]]),
  } as unknown as Parameters<typeof computeCharacterSheet>[1];
  const items = [0, 2].map((n) => ({
    equipment_id,
    id: crypto.randomUUID(),
    initial_uses: { [id]: n },
  }));
  const input = characterSheetSchema.parse({
    ...sheet,
    inventory: { items },
    spent_uses: { [`${items[1]!.id}/${id}`]: [true, true] },
  });
  const benefits = computeCharacterSheet(input, catalogue).activatable_benefits;
  assert.equal(benefits.length, 1);
  assert.equal(benefits[0]?.status, "applied");
  assert.deepEqual(benefits[0]?.counters[0]?.checked, [true, true]);
});

test("saving throws use the ability modifier and the total level proficiency bonus", () => {
  const level = { class_id: crypto.randomUUID(), hit_points: 6, hit_points_method: "average" };
  const result = computeCharacterSheet(
    characterSheetSchema.parse({
      ...sheet,
      base: [
        ...sheet.base,
        {
          formula: "1",
          operation: "set_base_if_better",
          target: "abilities.dexterity.save_proficiency",
        },
        {
          formula: "0.5",
          operation: "set_base_if_better",
          target: "abilities.wisdom.save_proficiency",
        },
        { formula: "2", operation: "add", target: "abilities.dexterity.save" },
        { formula: "@dex_save", operation: "set_base", target: "armor_class" },
      ],
      levels: [level, level, level, level, { ...level, class_id: crypto.randomUUID() }],
    }),
  );
  assert.equal(result.abilities.dexterity.save.value, 9);
  assert.equal(result.abilities.dexterity.modifier.value, 4);
  assert.equal(result.abilities.wisdom.save.value, 0);
  assert.equal(result.armor_class.value, 9);
  for (const ability of Object.values(result.abilities)) {
    if (ability.save_proficiency.value === 0)
      assert.equal(ability.save.value, ability.modifier.value);
  }
});

test("standard skills use their ability and the highest proficiency alternative", () => {
  const level = { class_id: crypto.randomUUID(), hit_points: 6, hit_points_method: "average" };
  const result = computeCharacterSheet(
    characterSheetSchema.parse({
      ...sheet,
      base: [
        ...sheet.base,
        { formula: "0.5", operation: "set_base_if_better", target: "skills.insight.proficiency" },
        { formula: "1", operation: "set_base_if_better", target: "skills.perception.proficiency" },
        {
          formula: "2",
          operation: "set_base_if_better",
          target: "skills.sleight_of_hand.proficiency",
        },
        {
          formula: "0.5",
          operation: "set_base_if_better",
          target: "skills.sleight_of_hand.proficiency",
        },
        { formula: "@insight_passive", operation: "set_base", target: "armor_class" },
      ],
      levels: Array(5).fill(level),
    }),
  );
  assert.equal(Object.keys(result.skills).length, 18);
  for (const skill of Object.values(result.skills))
    assert.notEqual(skill.modifier.value, undefined);
  assert.equal(result.skills.stealth.modifier.value, 4);
  assert.equal(result.skills.insight.modifier.value, 0);
  assert.equal(result.skills.perception.modifier.value, 2);
  assert.equal(result.skills.sleight_of_hand.proficiency.value, 2);
  assert.equal(result.skills.sleight_of_hand.modifier.value, 10);
  for (const skill of Object.values(result.skills)) {
    assert.equal(skill.passive.value, 10 + skill.modifier.value!);
  }
  assert.equal(result.armor_class.value, 10);
});

test("passive bonuses do not change the skill modifier", () => {
  const result = computeCharacterSheet({
    ...sheet,
    base: [...sheet.base, { formula: "5", operation: "add", target: "skills.perception.passive" }],
  });
  assert.equal(result.skills.perception.modifier.value, -1);
  assert.equal(result.skills.perception.passive.value, 14);
});

test("formulas read the modified proficiency bonus at level 20", () => {
  const level = { class_id: crypto.randomUUID(), hit_points: 6, hit_points_method: "average" };
  const result = computeCharacterSheet(
    characterSheetSchema.parse({
      ...sheet,
      base: [{ formula: "@pb", operation: "set_base", target: "armor_class" }],
      custom: [
        { formula: "1", id: crypto.randomUUID(), operation: "add", target: "proficiency_bonus" },
      ],
      levels: Array(20).fill(level),
    }),
  );
  assert.equal(result.proficiency_bonus.value, 7);
  assert.equal(result.armor_class.value, 7);
});

test("aggregates interleaved classes in acquisition order without losing the subclass", () => {
  const fighter = crypto.randomUUID();
  const wizard = crypto.randomUUID();
  const champion = crypto.randomUUID();
  const input = characterSheetSchema.parse({
    ...sheet,
    levels: [
      { class_id: fighter, hit_points: 10, hit_points_method: "maximum" },
      { class_id: fighter, hit_points: 6, hit_points_method: "average" },
      { class_id: wizard, hit_points: 4, hit_points_method: "roll" },
      { class_id: fighter, hit_points: 8, hit_points_method: "roll", subclass_id: champion },
      { class_id: fighter, hit_points: 6, hit_points_method: "average" },
    ],
  });
  const result = computeCharacterSheet(input);
  assert.equal(result.level, 5);
  assert.equal(result.proficiency_bonus.value, 3);
  assert.deepEqual(result.classes, [
    { class_id: fighter, level: 4, subclass_id: champion },
    { class_id: wizard, level: 1, subclass_id: null },
  ]);
  assert.equal(result.hit_points.maximum.value, 34);
  assert.deepEqual(result.hit_points.maximum.contributions[4]?.origin, {
    class_id: fighter,
    kind: "level",
    level: 4,
  });
  const earlier = computeCharacterSheet({ ...input, levels: input.levels.slice(0, 3) });
  assert.equal(earlier.classes[0]?.subclass_id, null);
  assert.equal(earlier.hit_points.maximum.value, 20);
});

test("recomputes HP per level with the current Constitution, a minimum of one and custom bonuses", () => {
  const class_id = crypto.randomUUID();
  const input = characterSheetSchema.parse({
    ...sheet,
    custom: [
      {
        formula: "@level",
        id: crypto.randomUUID(),
        operation: "add",
        target: "hit_points.maximum",
      },
      { formula: "@max_hp", id: crypto.randomUUID(), operation: "set_base", target: "armor_class" },
    ],
    levels: [
      { class_id, hit_points: 10, hit_points_method: "maximum" },
      { class_id, hit_points: 1, hit_points_method: "roll" },
    ],
  });
  for (const [score, expected] of [
    [6, 11],
    [16, 19],
  ] as const) {
    const result = computeCharacterSheet({
      ...input,
      base: [
        { formula: String(score), operation: "set_base", target: "abilities.constitution.score" },
      ],
    });
    assert.equal(result.hit_points.maximum.value, expected);
    assert.equal(result.armor_class.value, expected);
  }
});

test("intrinsic stealth disadvantage persists with training and does not stack without it", () => {
  const id = crypto.randomUUID();
  const equipment_id = crypto.randomUUID();
  const armor = {
    armor_class_modifier: 0,
    base_armor_class: 16,
    imposes_stealth_disadvantage: true,
    kind: "armor",
    type: "heavy",
  };
  const catalogue = { armor: new Map([[equipment_id, armor]]) } as unknown as Parameters<
    typeof computeCharacterSheet
  >[1];
  const input = characterSheetSchema.parse({
    ...sheet,
    inventory: { items: [{ equipment_id, equipped: true, id }] },
  });
  const stealth = () => computeCharacterSheet(input, catalogue).skills.stealth.modifier;
  const penalties = () =>
    stealth().contributions.filter((entry) => entry.operation === "disadvantage");
  assert.equal(penalties().length, 2);
  assert.equal(stealth().advantage, "disadvantage");
  input.base.push({ operation: "advantage", target: "skills.stealth.modifier" });
  assert.equal(stealth().advantage, undefined);
  input.base.pop();
  input.base.push({ operation: "grant", target: "proficiencies.armor_types", value: "heavy" });
  assert.equal(penalties().length, 1);
  assert.deepEqual(penalties()[0]?.origin, { id, kind: "equipment" });
  assert.equal(stealth().advantage, "disadvantage");
  input.inventory.items[0]!.equipped = false;
  assert.equal(stealth().advantage, undefined);
});

test("two copies of the same equipment keep independent choices", () => {
  const equipment_id = crypto.randomUUID();
  const choice = {
    count: 1,
    id: crypto.randomUUID(),
    key: "training",
    name: { en: "Training" },
    sources: [{ enum: "skill", type: "enum", values: [] }],
  };
  const benefit = benefitSchema.parse({
    contributions: [
      { formula: "1", operation: "set_base_if_better", target: "skills.#training.proficiency" },
    ],
    id: crypto.randomUUID(),
    name: { en: "Training" },
  });
  const catalogue = {
    item: new Map([[equipment_id, { benefits: [benefit], choices: [choice], kind: "item" }]]),
  } as unknown as Parameters<typeof computeCharacterSheet>[1];
  const input = characterSheetSchema.parse({
    ...sheet,
    inventory: {
      items: ["insight", "perception"].map((skill) => ({
        choices: { [choice.id]: [skill] },
        equipment_id,
        id: crypto.randomUUID(),
      })),
    },
  });
  const computed = computeCharacterSheet(input, catalogue);
  assert.equal(computed.inventory.items.length, 2);
  assert.equal(computed.skills.insight.proficiency.value, 1);
  assert.equal(computed.skills.perception.proficiency.value, 1);
});

test("equipment binds conditions and spent uses to the carried instance", () => {
  const equipment_id = crypto.randomUUID();
  const id = crypto.randomUUID();
  const second = crypto.randomUUID();
  const bag = crypto.randomUUID();
  const warehouse = crypto.randomUUID();
  const counterId = crypto.randomUUID();
  const benefit = benefitSchema.parse({
    activation: { type: "action" },
    condition: "$self.attuned && $self.equipped",
    contributions: [{ formula: "2", operation: "add", target: "armor_class" }],
    id: crypto.randomUUID(),
    name: { en: "Guard" },
    counter_ids: [counterId],
  });
  const passive = benefitSchema.parse({
    contributions: [
      { condition: "$self.attuned", formula: "1", operation: "add", target: "initiative" },
    ],
    id: crypto.randomUUID(),
    name: { en: "Alert" },
  });
  const data = {
    benefits: [benefit, passive],
    choices: [],
    counters: [{ id: counterId, key: "guard", name: {}, maximum: "2", recharge: [] }],
  };
  assert.equal(validateBenefitList(data, equipmentSelfReferences), undefined);
  assert.equal(validateBenefitList(data), "invalid_benefit");
  const catalogue = {
    item: new Map([[equipment_id, { ...data, kind: "item", required_attunement_slots: 1 }]]),
  } as unknown as Parameters<typeof computeCharacterSheet>[1];
  const input = characterSheetSchema.parse({
    ...sheet,
    inventory: {
      containers: [{ carried: false, id: warehouse, name: "Warehouse" }],
      items: [
        { attuned: true, equipment_id, equipped: true, id },
        { attuned: true, container_id: bag, equipment_id, id: second },
        { container_id: warehouse, equipment_id: crypto.randomUUID(), id: bag },
      ],
    },
    spent_uses: { [`${id}/${counterId}`]: 1 },
  });
  const compute = () => computeCharacterSheet(input, catalogue);
  const stored = compute();
  assert.equal(stored.armor_class.value, 16);
  const origin = stored.armor_class.contributions.at(-1)!.origin;
  assert.ok(origin.kind === "equipment");
  assert.equal(origin.condition_formula, "$self.attuned && $self.equipped");
  assert.equal(stored.initiative.value, 5);
  assert.equal(stored.attunement.used, 2);
  assert.equal(stored.activatable_benefits.length, 1);
  input.inventory.containers[0]!.carried = true;
  const carried = compute();
  assert.equal(carried.initiative.value, 6);
  assert.equal(carried.armor_class.value, 16);
  assert.deepEqual(
    carried.activatable_benefits.map((b) => [b.status, b.counters[0]?.spent]),
    [
      ["applied", 1],
      ["condition_not_met", 0],
    ],
  );
  input.inventory.items[0]!.attuned = false;
  assert.equal(compute().armor_class.value, 14);
  input.inventory.items[1]!.quantity = 0;
  assert.equal(compute().initiative.value, 4);
});

test("equipment conditions distinguish armor categories and shields without training", () => {
  const types = ["light", "medium", "heavy", "shield"];
  const items = types.map(() => ({ equipment_id: crypto.randomUUID(), id: crypto.randomUUID() }));
  const catalogue = {
    armor: new Map(
      items.map(({ equipment_id }, i) => [
        equipment_id,
        {
          armor_class_modifier: 0,
          base_armor_class: 12,
          kind: "armor",
          type: types[i],
        },
      ]),
    ),
  } as unknown as Parameters<typeof computeCharacterSheet>[1];
  const input = characterSheetSchema.parse({
    ...sheet,
    base: [
      "@wearing_armor",
      "@wearing_light_armor",
      "@wearing_medium_armor",
      "@wearing_heavy_armor",
      "@holding_shield",
    ].map((condition) => ({ condition, formula: "1", operation: "add", target: "initiative" })),
    inventory: { items },
  });
  const states = () =>
    computeCharacterSheet(input, catalogue)
      .initiative.contributions.filter((entry) => entry.origin.kind === "base")
      .map((entry) => entry.status === "applied");
  assert.deepEqual(states(), [false, false, false, false, false]);
  for (const [index, item] of input.inventory.items.entries()) {
    item.equipped = true;
    assert.deepEqual(states(), [index !== 3, index === 0, index === 1, index === 2, index === 3]);
    item.equipped = false;
  }
});

test("armor reduces walking speed once until all ability requirements are met", () => {
  const id = crypto.randomUUID();
  const equipment_id = crypto.randomUUID();
  const armor = {
    armor_class_modifier: 0,
    base_armor_class: 16,
    kind: "armor",
    required_str: 15,
    required_wis: 12,
    type: "heavy",
  };
  const catalogue = { armor: new Map([[equipment_id, armor]]) } as unknown as Parameters<
    typeof computeCharacterSheet
  >[1];
  const input = characterSheetSchema.parse({
    ...sheet,
    inventory: { items: [{ equipment_id, equipped: true, id }] },
  });
  const walk = () => computeCharacterSheet(input, catalogue).speed.walk;
  assert.equal(walk().value, 600);
  assert.deepEqual(walk().contributions.at(-1)?.origin, { id, kind: "equipment" });
  input.base.push({ formula: "15", operation: "set_base", target: "abilities.strength.score" });
  assert.equal(walk().value, 600);
  input.base.push({ formula: "12", operation: "set_base", target: "abilities.wisdom.score" });
  assert.equal(walk().value, 900);
  input.base.pop();
  input.inventory.items[0]!.equipped = false;
  assert.equal(walk().value, 900);
});

test("without training heavy armor sets AC but a shield grants no bonus", () => {
  const items = ["heavy", "shield"].map(() => ({
    equipment_id: crypto.randomUUID(),
    equipped: true,
    id: crypto.randomUUID(),
  }));
  const armor = new Map(
    items.map((item, index) => [
      item.equipment_id,
      {
        armor_class_max_cha_modifier: 0,
        armor_class_max_con_modifier: 0,
        armor_class_max_dex_modifier: 0,
        armor_class_max_int_modifier: 0,
        armor_class_max_str_modifier: 0,
        armor_class_max_wis_modifier: 0,
        armor_class_modifier: index ? 2 : 0,
        base_armor_class: index ? 0 : 16,
        id: item.equipment_id,
        kind: "armor",
        type: index ? "shield" : "heavy",
      },
    ]),
  );
  const catalogue = { armor } as unknown as Parameters<typeof computeCharacterSheet>[1];
  const equipped = characterSheetSchema.parse({ ...sheet, inventory: { items } });
  const result = computeCharacterSheet(equipped, catalogue);
  assert.deepEqual(
    result.inventory.items.map((i) => i.equipped),
    [true, true],
  );
  assert.equal(result.armor_class.value, 16);
  assert.equal(result.abilities.strength.modifier.advantage, "disadvantage");
  assert.equal(result.abilities.dexterity.modifier.advantage, "disadvantage");
  assert.equal(result.abilities.strength.save.advantage, "disadvantage");
  assert.equal(result.abilities.dexterity.save.advantage, "disadvantage");
  assert.equal(result.initiative.advantage, "disadvantage");
  assert.equal(result.skills.athletics.modifier.advantage, "disadvantage");
  assert.equal(result.skills.stealth.modifier.advantage, "disadvantage");
  assert.equal(result.skills.perception.modifier.advantage, undefined);
  assert.equal(result.abilities.constitution.save.advantage, undefined);
  assert.equal(result.skills.stealth.modifier.value, 4);

  const [heavy] = items;
  assert.deepEqual(result.initiative.contributions.at(-1)?.origin, {
    id: heavy!.id,
    kind: "equipment",
  });
  equipped.custom.push({
    description: "",
    id: crypto.randomUUID(),
    operation: "advantage",
    target: "initiative",
  });
  assert.equal(computeCharacterSheet(equipped, catalogue).initiative.advantage, undefined);
  equipped.base.push({
    condition: "@dex_mod > 0",
    operation: "grant",
    target: "proficiencies.armor_types",
    value: "heavy",
  });
  assert.equal(computeCharacterSheet(equipped, catalogue).initiative.advantage, "advantage");
  equipped.base.pop();
  equipped.base.push({
    operation: "grant",
    target: "proficiencies.armor_ids",
    value: heavy!.equipment_id,
  });
  assert.equal(
    computeCharacterSheet(equipped, catalogue).skills.stealth.modifier.advantage,
    undefined,
  );
  equipped.base.pop();
  equipped.inventory.items[0]!.equipped = false;
  assert.equal(computeCharacterSheet(equipped, catalogue).initiative.advantage, "advantage");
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
        operation: "set_base",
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
      { formula: "12", id: crypto.randomUUID(), operation: "set_final", target: "armor_class" },
    ],
  });
  const result = computeCharacterSheet(input);
  assert.equal(result.abilities.dexterity.score.contributions.at(-1)?.status, "error");
  assert.equal(result.armor_class.value, 12);
});

test("armor sets AC before shield and custom bonuses, with separate limits per ability", () => {
  const equipment_id = crypto.randomUUID();
  const shield = crypto.randomUUID();
  const id = crypto.randomUUID();
  const armor = {
    armor_class_max_cha_modifier: 0,
    armor_class_max_con_modifier: 0,
    armor_class_max_dex_modifier: null as number | null,
    armor_class_max_int_modifier: 0,
    armor_class_max_str_modifier: 0,
    armor_class_max_wis_modifier: 0,
    armor_class_modifier: 1,
    base_armor_class: 12,
    kind: "armor",
    type: "light",
  };
  const catalogue = {
    armor: new Map([
      [equipment_id, armor],
      [shield, { ...armor, armor_class_modifier: 2, type: "shield" }],
    ]),
  } as unknown as Parameters<typeof computeCharacterSheet>[1];
  const input = characterSheetSchema.parse({
    ...sheet,
    base: [
      ...sheet.base,
      { operation: "grant", target: "proficiencies.armor_types", value: "shield" },
    ],
    custom: [{ formula: "1", id: crypto.randomUUID(), operation: "add", target: "armor_class" }],
    inventory: {
      items: [
        { equipment_id, equipped: true, id },
        { equipment_id: shield, equipped: true, id: crypto.randomUUID() },
      ],
    },
  });
  const ac = () => computeCharacterSheet(input, catalogue).armor_class;
  assert.equal(ac().value, 20);
  assert.deepEqual(ac().contributions[1]?.origin, { id, kind: "equipment" });
  armor.armor_class_max_dex_modifier = 2;
  assert.equal(ac().value, 18);
  armor.armor_class_max_dex_modifier = 0;
  assert.equal(ac().value, 16);
  armor.armor_class_max_wis_modifier = 2;
  assert.equal(ac().value, 15);
  input.inventory.items[0]!.equipped = false;
  assert.equal(ac().value, 17);
});

test("shield AC follows equipment, specific training and custom revocations", () => {
  const id = crypto.randomUUID();
  const equipment_id = crypto.randomUUID();
  const other = crypto.randomUUID();
  const catalogue = {
    armor: new Map([
      [equipment_id, { armor_class_modifier: 3, kind: "armor", type: "shield" }],
      [other, { armor_class_modifier: 2, kind: "armor", type: "shield" }],
    ]),
  } as unknown as Parameters<typeof computeCharacterSheet>[1];
  const input = characterSheetSchema.parse({
    ...sheet,
    custom: [{ formula: "1", id: crypto.randomUUID(), operation: "add", target: "armor_class" }],
    inventory: {
      items: [
        { equipment_id, equipped: true, id },
        { equipment_id: other, equipped: true, id: crypto.randomUUID() },
      ],
    },
  });
  const ac = () => computeCharacterSheet(input, catalogue).armor_class;
  assert.equal(ac().value, 15);
  input.base.push({ operation: "grant", target: "proficiencies.armor_ids", value: other });
  assert.equal(ac().value, 17);
  input.base.push({
    condition: "@dex_mod > 0",
    operation: "grant",
    target: "proficiencies.armor_types",
    value: "shield",
  });
  assert.equal(ac().value, 18);
  assert.deepEqual(ac().contributions.at(-2)?.origin, { id, kind: "equipment" });
  input.custom.push({
    description: "",
    id: crypto.randomUUID(),
    operation: "revoke",
    target: "proficiencies.armor_types",
    value: "shield",
  });
  assert.equal(ac().value, 17);
  input.inventory.items[1]!.equipped = false;
  assert.equal(ac().value, 15);
  assert.equal(computeCharacterSheet(input).armor_class.value, 15);
});

test("conditional proficiencies use final statistics and retain source order", () => {
  const armor = { operation: "grant", target: "proficiencies.armor_types", value: "shield" };
  const input = characterSheetSchema.parse({
    ...sheet,
    base: [
      ...sheet.base,
      {
        condition: "@ac > 12",
        operation: "grant",
        target: "proficiencies.language_ids",
        value: crypto.randomUUID(),
      },
      armor,
    ],
    custom: [
      { ...armor, condition: "@ac > 12", id: crypto.randomUUID(), operation: "revoke" },
      { formula: "12", id: crypto.randomUUID(), operation: "set_final", target: "armor_class" },
    ],
  });
  const { proficiencies } = computeCharacterSheet(input);
  assert.deepEqual(
    proficiencies.armor_types.map((entry) => entry.value),
    ["shield"],
  );
  assert.deepEqual(
    proficiencies.contributions.map((entry) => entry.status),
    ["condition_not_met", "applied", "condition_not_met"],
  );
  input.custom.pop();
  assert.equal(computeCharacterSheet(input).proficiencies.armor_types.length, 0);
});

test("detects cycles through carrying size and its numeric multiplier", () => {
  const input = characterSheetSchema.parse({
    ...sheet,
    base: [
      { condition: "@carrying_capacity > 0", operation: "set", target: "size", value: "large" },
    ],
  });
  assert.throws(
    () => computeCharacterSheet(input),
    /Circular dependency: .*@carrying_multiplier.*size/,
  );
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

test("background feat warnings follow active choices and disappear on revocation", () => {
  const id = crypto.randomUUID();
  const feat = crypto.randomUUID();
  const choice = {
    count: 1,
    id: crypto.randomUUID(),
    key: "skill",
    sources: [{ enum: "skill", type: "enum", values: [] }],
  };
  const catalogue = {
    background: new Map([
      [
        id,
        { ability_scores: [], feat_id: feat, id, skill_proficiencies: [], starting_equipment: [] },
      ],
    ]),
    feat: new Map([[feat, { benefits: [], choices: [choice] }]]),
  } as unknown as Parameters<typeof computeCharacterSheet>[1];
  const character = characterSheetSchema.parse({ ...sheet, background: { id } });
  const path = `${id}/${feat}`;
  const issues = () => computeCharacterSheet(character, catalogue).choice_issues;
  assert.deepEqual(issues(), [{ choice, kind: "incomplete", origin: "background", path }]);
  character.feat_choices[path] = { [choice.id]: ["unknown"] };
  assert.equal(issues()[0]?.kind, "invalid");
  character.custom.push({
    description: "",
    grant_path: path,
    id: crypto.randomUUID(),
    operation: "revoke",
    target: "feats",
    value: feat,
  });
  assert.deepEqual(issues(), []);
  character.custom.pop();
  character.feat_choices[path] = { [choice.id]: ["stealth"] };
  assert.deepEqual(issues(), []);
});

test("equipment use rolls survive serialization and stay separate per copy", () => {
  const maximum = "1d6 + 4";
  const limit = initialUses(maximum)!;
  assert.equal(limit.minimum, 5);
  assert.equal(limit.maximum, 10);
  const rolled = limit.roll();
  assert.ok(rolled >= 5 && rolled <= 10);
  assert.equal(initialUses("1d6 - 1"), undefined);
  const equipment_id = crypto.randomUUID();
  const id = crypto.randomUUID();
  const benefit = benefitSchema.parse({
    activation: { type: "action" },
    contributions: [],
    id,
    name: { en: "Dust" },
    counter_ids: [id],
  });
  const data = {
    benefits: [benefit],
    choices: [],
    counters: [{ id, key: "dust", name: {}, maximum, recharge: [] }],
  };
  assert.equal(validateBenefitList(data, equipmentSelfReferences), undefined);
  assert.equal(validateBenefitList(data), "invalid_benefit");
  const catalogue = {
    item: new Map([[equipment_id, { ...data, kind: "item" }]]),
  } as unknown as Parameters<typeof computeCharacterSheet>[1];
  const items = [rolled, 7].map((value) => ({
    equipment_id,
    id: crypto.randomUUID(),
    initial_uses: { [id]: value },
  }));
  const input = characterSheetSchema.parse({
    ...sheet,
    inventory: { items },
    spent_uses: { [`${items[0]!.id}/${id}`]: 2 },
  });
  assert.equal(mergeInventoryItems(input.inventory.items).length, 2);
  for (const copy of [input, characterSheetSchema.parse(JSON.parse(JSON.stringify(input)))]) {
    const result = computeCharacterSheet(copy, catalogue);
    assert.deepEqual(
      result.activatable_benefits.map((b) => [b.counters[0]?.maximum, b.counters[0]?.spent]),
      [
        [rolled, 2],
        [7, 0],
      ],
    );
  }
});
