import assert from "node:assert/strict";
import test from "node:test";
import {
  baseAbilityScores,
  updateBaseAbilityScores,
} from "../src/models/character-sheets/base-ability-scores.ts";
import { characterSheetSchema } from "../src/models/character-sheets/character-sheet.ts";
import { computeCharacterSheet } from "../src/models/character-sheets/computed-character-sheet.ts";
import {
  editInventoryItem,
  inventoryDestinations,
  inventoryItemSchema,
  mergeInventoryItems,
  moveInventoryItem,
  removeInventoryEntry,
  setInventoryItemState,
} from "../src/models/character-sheets/inventory.ts";
import { setQuickProficiency } from "../src/models/character-sheets/quick-proficiency.ts";
import {
  matchesTargetFilters,
  type WeaponContext,
} from "../src/models/character-sheets/target-filters.ts";

//------------------------------------------------------------------------------
// Character Sheet Fixture
//------------------------------------------------------------------------------

const sheet = {
  id: crypto.randomUUID(),
  name: "Aldara",
  source_id: crypto.randomUUID(),
};

test("attack profiles exclude proficiency and resolve independent contributions", () => {
  const character = characterSheetSchema.parse({
    ...sheet,
    base: [
      { formula: "14", operation: "set_base", target: "abilities.strength.score" },
      { formula: "18", operation: "set_base", target: "abilities.dexterity.score" },
      { formula: "3", operation: "set_base", target: "proficiency_bonus" },
    ],
  });
  const { attacks } = computeCharacterSheet(character);
  for (const [key, profile] of Object.entries(attacks)) {
    const modifier = key === "ranged_weapon" ? 4 : 2;
    assert.equal(profile.attack_bonus.value, modifier);
    assert.equal(profile.damage.value, modifier);
    assert.equal(profile.save_dc.value, 8 + modifier);
  }

  const changed = computeCharacterSheet(
    characterSheetSchema.parse({
      ...character,
      custom: [
        {
          id: crypto.randomUUID(),
          formula: "@dex_mod",
          operation: "set_base_if_better",
          target: "attacks.unarmed.attack_bonus",
        },
        {
          id: crypto.randomUUID(),
          formula: "1",
          operation: "add",
          target: "attacks.unarmed.damage",
        },
        {
          id: crypto.randomUUID(),
          formula: "8 + @unarmed_attack_bonus",
          operation: "set_base",
          target: "attacks.unarmed.save_dc",
        },
      ],
    }),
  ).attacks;
  assert.equal(changed.unarmed.attack_bonus.value, 4);
  assert.equal(changed.unarmed.damage.value, 3);
  assert.equal(changed.unarmed.save_dc.value, 12);
  assert.equal(changed.melee_weapon.damage.value, 2);
});

test("attack actions apply proficiency per roll or save without changing the profile", () => {
  const storage = crypto.randomUUID();
  const dagger = {
    damage: "1d4",
    id: crypto.randomUUID(),
    is_melee: true,
    is_ranged: false,
    kind: "weapon",
    properties: ["throw", "finesse"],
    type: "simple",
  };
  const bow = {
    ...dagger,
    id: crypto.randomUUID(),
    is_melee: false,
    is_ranged: true,
    properties: [],
  };
  const catalogue = {
    weapon: new Map([dagger, bow].map((w) => [w.id, w])),
  } as unknown as Parameters<typeof computeCharacterSheet>[1];
  const character = characterSheetSchema.parse({
    ...sheet,
    base: [
      { formula: "14", operation: "set_base", target: "abilities.strength.score" },
      { formula: "18", operation: "set_base", target: "abilities.dexterity.score" },
      { formula: "3", operation: "set_base", target: "proficiency_bonus" },
      {
        operation: "grant",
        target: "proficiencies.weapon_filter",
        value: { category: "simple", properties_any: ["finesse"] },
      },
    ],
    inventory: {
      containers: [{ carried: false, id: storage, name: "Depot" }],
      items: [
        { equipment_id: dagger.id, id: crypto.randomUUID(), quantity: 3 },
        { equipment_id: bow.id, id: crypto.randomUUID() },
        { container_id: storage, equipment_id: dagger.id, id: crypto.randomUUID() },
        { equipment_id: bow.id, id: crypto.randomUUID(), quantity: 0 },
      ],
    },
  });
  const { attack_actions, attacks } = computeCharacterSheet(character, catalogue);
  assert.equal(attacks.melee_weapon.attack_bonus.value, 2);
  const melee = attack_actions.find((action) => action.profile === "melee_weapon");
  assert.ok(melee?.kind === "weapon");
  assert.deepEqual(
    melee.attack_bonus.virtual.map((c) => [c.operation, "formula" in c && c.formula]),
    [
      ["set_base_if_better", "@dex_mod"],
      ["add", "@pb"],
    ],
  );
  assert.deepEqual(
    melee.damage.virtual.map((c) => [c.operation, "formula" in c && c.formula]),
    [
      ["set_base_if_better", "@dex_mod"],
      ["add_dice", "1d4"],
    ],
  );
  assert.equal(melee.damage.dice, "+ 1d4");
  assert.ok(melee.attack_bonus.virtual.every((c) => c.origin.kind === "equipment"));
  assert.deepEqual(
    attack_actions.map((action) =>
      action.resolution === "saving_throw"
        ? [action.kind, action.save_dc.value]
        : [action.profile, action.attack_bonus.value, action.damage.value],
    ),
    [
      ["unarmed", 5, 3],
      ["grapple", 13],
      ["shove", 13],
      ["melee_weapon", 7, 4],
      ["thrown_weapon", 7, 4],
      ["ranged_weapon", 4, 4],
    ],
  );
});

test("damage combines matching types and resolves additional damage independently", () => {
  const fire = crypto.randomUUID();
  const slashing = crypto.randomUUID();
  const weapon = {
    damage: "1d8",
    damage_type: slashing,
    damage_versatile: "1d10",
    id: crypto.randomUUID(),
    is_melee: true,
    kind: "weapon",
    properties: ["versatile"],
  };
  const catalogue = { weapon: new Map([[weapon.id, weapon]]) } as unknown as Parameters<
    typeof computeCharacterSheet
  >[1];
  const target = "attacks.melee_weapon.damage";
  const character = characterSheetSchema.parse({
    ...sheet,
    base: [
      { formula: "16", operation: "set_base", target: "abilities.strength.score" },
      { damage_type_id: slashing, formula: "2", operation: "add", target },
      { damage_type_id: fire, formula: "2d6", operation: "add_dice", target },
    ],
    custom: [
      { damage_type_id: fire, formula: "1", id: crypto.randomUUID(), operation: "add", target },
      {
        damage_type_id: fire,
        formula: "1d4",
        id: crypto.randomUUID(),
        operation: "subtract_dice",
        target,
      },
    ],
    inventory: { items: [{ equipment_id: weapon.id, id: crypto.randomUUID() }] },
  });
  const action = computeCharacterSheet(character, catalogue).attack_actions.find(
    (a) => a.kind === "weapon",
  );
  assert.ok(action?.kind === "weapon" && action.damage_versatile);
  for (const stat of [action.damage, action.damage_versatile]) {
    assert.equal(stat.value, 5);
    assert.deepEqual(stat.additional_damage, [
      { damage_type_id: fire, dice: "+ 2d6 - 1d4", value: 1 },
    ]);
  }
  assert.equal(action.damage.dice, "+ 1d8");
  assert.equal(action.damage_versatile.dice, "+ 1d10");
});

test("ranged weapon filters use the weapon classification independently of throwing", () => {
  for (const [melee, ranged] of [
    [true, false],
    [false, true],
    [true, true],
  ] as const) {
    const context: WeaponContext = {
      grip: "one_handed",
      itemId: crypto.randomUUID(),
      weapon: {
        is_melee: melee,
        is_ranged: ranged,
        properties: ["throw"],
      } as WeaponContext["weapon"],
    };
    assert.equal(
      matchesTargetFilters(
        [{ all: [{ kind: "weapon_kind", operator: "is", value: "ranged" }] }],
        { kind: "base" },
        context,
      ),
      ranged,
    );
  }
});

test("weapon filters apply once per matching attack and preserve the profile", () => {
  const target = "attacks.melee_weapon.damage";
  const sword = {
    benefits: [
      {
        contributions: [
          { formula: "3", operation: "add", target, target_filters: [{ all: [{ kind: "self" }] }] },
        ],
        description: {},
        id: crypto.randomUUID(),
        name: {},
      },
    ],
    choices: [],
    counters: [],
    damage: "1d8",
    damage_versatile: "1d10",
    id: crypto.randomUUID(),
    is_melee: true,
    kind: "weapon",
    properties: ["versatile"],
    type: "martial",
  };
  const club = {
    ...sword,
    benefits: [],
    damage: "1d4",
    damage_versatile: null,
    id: crypto.randomUUID(),
    properties: ["light"],
    type: "simple",
  };
  const weapons = [sword, club];
  const catalogue = { weapon: new Map(weapons.map((w) => [w.id, w])) } as unknown as Parameters<
    typeof computeCharacterSheet
  >[1];
  const character = characterSheetSchema.parse({
    ...sheet,
    base: [{ formula: "14", operation: "set_base", target: "abilities.strength.score" }],
    custom: [
      {
        formula: "2",
        id: crypto.randomUUID(),
        operation: "add",
        target,
        target_filters: [
          { all: [{ kind: "weapon", operator: "is", values: [sword.id] }] },
          {
            all: [
              { kind: "weapon_category", operator: "is", values: ["martial"] },
              { kind: "weapon_property", operator: "none", values: ["heavy"] },
            ],
          },
        ],
      },
      {
        formula: "1",
        id: crypto.randomUUID(),
        operation: "add",
        target,
        target_filters: [{ all: [{ kind: "grip", operator: "is", value: "two_handed" }] }],
      },
      {
        formula: "1d6",
        id: crypto.randomUUID(),
        operation: "add_dice",
        target,
        target_filters: [
          {
            all: [
              { kind: "weapon_category", operator: "is", values: ["simple"] },
              { kind: "weapon_property", operator: "all", values: ["light"] },
            ],
          },
        ],
      },
    ],
    inventory: { items: weapons.map((w) => ({ equipment_id: w.id, id: crypto.randomUUID() })) },
  });
  const computed = computeCharacterSheet(character, catalogue);
  assert.equal(computed.attacks.melee_weapon.damage.value, 2);
  const [first, second] = computed.attack_actions.filter((a) => a.kind === "weapon");
  assert.equal(first?.damage.value, 7);
  assert.equal(first?.damage_versatile?.value, 8);
  assert.equal(first?.damage.dice, "+ 1d8");
  assert.equal(second?.damage.value, 2);
  assert.equal(second?.damage.dice, "+ 1d4 + 1d6");
  assert.ok(
    second?.damage.contributions.some(
      (c) => c.status === "filtered" && c.origin.kind === "equipment",
    ),
  );
});

test("equipping copies keeps one attack per profile and distinct weapon choices", () => {
  const weapon = {
    damage: "1d6",
    id: crypto.randomUUID(),
    is_melee: true,
    is_ranged: false,
    kind: "weapon",
    properties: ["throw"],
  };
  const catalogue = { weapon: new Map([[weapon.id, weapon]]) } as unknown as Parameters<
    typeof computeCharacterSheet
  >[1];
  const stack = inventoryItemSchema.parse({
    equipment_id: weapon.id,
    id: crypto.randomUUID(),
    quantity: 5,
  });
  const other = { ...stack, choices: { [crypto.randomUUID()]: ["fire"] }, id: crypto.randomUUID() };
  const attacks = (items: (typeof stack)[]) =>
    computeCharacterSheet(
      characterSheetSchema.parse({ ...sheet, inventory: { items } }),
      catalogue,
    ).attack_actions.filter((action) => action.kind === "weapon");
  const initial = [stack, other];
  const before = attacks(initial);
  const first = crypto.randomUUID();
  const second = crypto.randomUUID();
  const once = setInventoryItemState("equipped", initial, stack.id, true, first);
  const twice = setInventoryItemState("equipped", once, stack.id, true, second);
  for (const items of [initial, once, twice]) {
    const rows = attacks(items);
    assert.deepEqual(
      rows.map((row) => row.profile),
      ["melee_weapon", "thrown_weapon", "melee_weapon", "thrown_weapon"],
    );
    assert.deepEqual(
      rows.map((row) => row.id),
      before.map((row) => row.id),
    );
  }
  const rows = attacks(twice);
  assert.deepEqual(rows[0]?.equipped_ids, [first, second]);
  assert.equal(rows[1]?.item_id, first);
  assert.equal(rows[2]?.equipped, false);
  const cleared = rows[0]!.equipped_ids.reduce(
    (items, id) => setInventoryItemState("equipped", items, id, false, crypto.randomUUID()),
    twice,
  );
  assert.deepEqual(cleared, initial);
});

test("versatile damage uses different locked dice with the same custom profile bonus", () => {
  const weapon = {
    damage: "1d8",
    damage_versatile: "1d10",
    id: crypto.randomUUID(),
    is_melee: true,
    kind: "weapon",
    properties: ["versatile"],
  };
  const character = characterSheetSchema.parse({
    ...sheet,
    base: [{ formula: "16", operation: "set_base", target: "abilities.strength.score" }],
    custom: [
      {
        formula: "2",
        id: crypto.randomUUID(),
        operation: "add",
        target: "attacks.melee_weapon.damage",
      },
    ],
    inventory: { items: [{ equipment_id: weapon.id, id: crypto.randomUUID() }] },
  });
  const catalogue = { weapon: new Map([[weapon.id, weapon]]) } as unknown as Parameters<
    typeof computeCharacterSheet
  >[1];
  const action = computeCharacterSheet(character, catalogue).attack_actions.find(
    (a) => a.kind === "weapon",
  );
  assert.ok(action?.kind === "weapon" && action.damage_versatile);
  assert.equal(action.damage.value, 5);
  assert.equal(action.damage_versatile.value, 5);
  assert.equal(action.damage.dice, "+ 1d8");
  assert.equal(action.damage_versatile.dice, "+ 1d10");
});

test("an incomplete sheet does not invent scores or store derived values", () => {
  const parsed = characterSheetSchema.parse({ ...sheet, armor_class: 15 });
  assert.deepEqual(parsed, {
    ...sheet,
    appearance: "",
    background: null,
    base: [],
    bonds: "",
    conditions: [],
    custom: [],
    death_saves: {
      failures: [false, false, false],
      successes: [false, false, false],
    },
    history: "",
    hit_points: { current: 0, temporary: 0 },
    levels: [],
    passive_skills: ["insight", "investigation", "perception"],
    personality: "",
    illumination: null,
    inspiration: { bardic: null, heroic: false },
    inventory: { containers: [], currency: {}, items: [], track_coin_weight: true },
    species: null,
    feat_choices: {},
    spent_uses: {},
  });
  assert.deepEqual(characterSheetSchema.parse(parsed), parsed);
});

test("heroic inspiration is independent of the bardic inspiration die", () => {
  for (const bardic of [null, "d4", "d6", "d8", "d10", "d12"]) {
    const inspiration = { bardic, heroic: true };
    assert.deepEqual(
      characterSheetSchema.parse({ ...sheet, inspiration }).inspiration,
      inspiration,
    );
  }
  assert.equal(
    characterSheetSchema.safeParse({ ...sheet, inspiration: { bardic: "d20", heroic: false } })
      .success,
    false,
  );
});

test("retains condition defenses independently of active conditions", () => {
  const condition_id = crypto.randomUUID();
  const conditions = [
    { condition_id, level: 1 },
    { condition_id: crypto.randomUUID(), level: 7 },
  ];
  const base = [{ operation: "immunity", target: "condition_defenses", value: condition_id }];
  const parsed = characterSheetSchema.parse({ ...sheet, base, conditions });
  assert.deepEqual(parsed.conditions, conditions);
  assert.deepEqual(computeCharacterSheet(parsed).condition_defenses, {
    [condition_id]: "immunity",
  });
});

test("condition defenses require a condition UUID and one supported defense", () => {
  for (const entry of [
    { operation: "immunity", value: "invalid" },
    { operation: "unknown", value: crypto.randomUUID() },
  ]) {
    const base = [{ ...entry, target: "condition_defenses" }];
    assert.equal(characterSheetSchema.safeParse({ ...sheet, base }).success, false);
  }
});

test("removing custom contributions restores physical traits and defenses", () => {
  const value = crypto.randomUUID();
  const parsed = characterSheetSchema.parse({
    ...sheet,
    base: [
      { formula: "42", operation: "set_base", target: "age" },
      { operation: "set", target: "alignment", value: "lawful_good" },
      { operation: "resistance", target: "damage_defenses", value },
    ],
    custom: [
      { formula: "10", id: crypto.randomUUID(), operation: "add", target: "age" },
      {
        condition: "@age > 50",
        id: crypto.randomUUID(),
        operation: "set",
        target: "alignment",
        value: "true_neutral",
      },
      { id: crypto.randomUUID(), operation: "revoke", target: "damage_defenses", value },
    ],
  });
  const changed = computeCharacterSheet(parsed);
  assert.equal(changed.age.value, 52);
  assert.equal(changed.alignment, "true_neutral");
  assert.equal(changed.damage_defenses[value], undefined);
  const original = computeCharacterSheet({ ...parsed, custom: [] });
  assert.equal(original.age.value, 42);
  assert.equal(original.height_cm.value, undefined);
  assert.equal(original.alignment, "lawful_good");
  assert.equal(original.damage_defenses[value], "resistance");
});

test("active conditions require positive integer levels", () => {
  for (const level of [-1, 0, 1.5]) {
    const conditions = [{ condition_id: crypto.randomUUID(), level }];
    assert.equal(characterSheetSchema.safeParse({ ...sheet, conditions }).success, false);
  }
});

test("retains the selected passive skills, including an empty selection", () => {
  for (const passive_skills of [[], ["stealth", "medicine"]]) {
    const parsed = characterSheetSchema.parse({ ...sheet, passive_skills });
    assert.deepEqual(parsed.passive_skills, passive_skills);
  }
});

test("retains independent death saves across a JSON round trip", () => {
  const death_saves = {
    failures: [false, true, false],
    successes: [true, false, true],
  };
  const parsed = characterSheetSchema.parse({ ...sheet, death_saves });
  assert.deepEqual(
    characterSheetSchema.parse(JSON.parse(JSON.stringify(parsed))).death_saves,
    death_saves,
  );
});

test("stores current and temporary HP without allowing contributions to either", () => {
  const hit_points = { current: 41, temporary: 5 };
  const parsed = characterSheetSchema.parse({
    ...sheet,
    hit_points: { ...hit_points, maximum: 49 },
  });
  assert.deepEqual(parsed.hit_points, hit_points);
  for (const target of ["hit_points.current", "hit_points.temporary"]) {
    const base = [{ formula: "2", operation: "add", target }];
    assert.equal(characterSheetSchema.safeParse({ ...sheet, base }).success, false);
  }
});

test("retains origin references without a catalogue", () => {
  const origins = { background: { id: crypto.randomUUID() }, species: { id: crypto.randomUUID() } };
  const parsed = characterSheetSchema.parse({ ...sheet, ...origins });
  assert.equal(parsed.background?.id, origins.background?.id);
  assert.equal(parsed.species?.id, origins.species?.id);
});

test("retains the hit point choice and subclass acquisition on each level", () => {
  const first = { class_id: crypto.randomUUID(), hit_points: 10, hit_points_method: "maximum" };
  const second = { ...first, hit_die_spent: true, hit_points: 6, hit_points_method: "average" };
  const third = {
    ...first,
    hit_points: 8,
    hit_points_method: "roll",
    subclass_id: crypto.randomUUID(),
  };
  const parsed = characterSheetSchema.parse({ ...sheet, levels: [first, second, third] });
  assert.deepEqual(parsed.levels, [
    { ...first, hit_die_spent: false, subclass_id: null },
    { ...second, subclass_id: null },
    { ...third, hit_die_spent: false },
  ]);
  assert.deepEqual(characterSheetSchema.parse(JSON.parse(JSON.stringify(parsed))), parsed);
  assert.ok(!("classes" in parsed));
  for (const hit_points of [0, -1, 1.5]) {
    assert.equal(
      characterSheetSchema.safeParse({ ...sheet, levels: [{ ...first, hit_points }] }).success,
      false,
    );
  }
});

test("base and custom contributions retain their order and limits across a JSON round trip", () => {
  const base = [
    { formula: "16", operation: "set_base", target: "abilities.dexterity.score" },
    { formula: "20", operation: "set_base", target: "abilities.strength.score" },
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
        operation: "set_final",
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
  const entry = { formula: "10", operation: "set_base", target: "armor_class" };
  assert.ok(characterSheetSchema.safeParse({ ...sheet, base: [entry] }).success);
  assert.equal(characterSheetSchema.safeParse({ ...sheet, custom: [entry] }).success, false);
});

test("both lists reject unknown targets", () => {
  for (const target of [
    "unknown",
    "abilities.unknown.score",
    "abilities.strength.unknown",
    "skills.sailing.modifier",
    "skills.insight.unknown",
  ]) {
    const entry = { formula: "1", id: crypto.randomUUID(), operation: "add", target };
    for (const key of ["base", "custom"]) {
      assert.equal(characterSheetSchema.safeParse({ ...sheet, [key]: [entry] }).success, false);
    }
  }
});

test("unspecified illumination enables all three light predicates", () => {
  const lights = ["bright_light", "dim_light", "darkness"] as const;
  const ids = lights.map(() => crypto.randomUUID());
  for (const illumination of [null, ...lights]) {
    const parsed = characterSheetSchema.parse({
      ...sheet,
      illumination,
      base: lights.map((light, index) => ({
        condition: `@${light}`,
        operation: "resistance",
        target: "damage_defenses",
        value: ids[index],
      })),
    });
    assert.deepEqual(
      Object.keys(computeCharacterSheet(parsed).damage_defenses),
      ids.filter((_, i) => illumination === null || lights[i] === illumination),
    );
  }
});

test("all defenses respect exclusions, conditions and later overrides", () => {
  const [a, b, c, d] = Array.from({ length: 4 }, () => crypto.randomUUID());
  const target = "damage_defenses";
  const character = characterSheetSchema.parse({
    ...sheet,
    base: [
      { operation: "immunity", target, value: a },
      { except: [a], operation: "resistance", target, value: "all" },
      { operation: "immunity", target, value: b },
      { operation: "revoke", target, value: c },
      { condition: "false", operation: "revoke", target, value: "all" },
      { except: [d], operation: "vulnerability", target: "condition_defenses", value: "all" },
    ],
  });
  const result = computeCharacterSheet(character, {
    defense_ids: { condition_defenses: [a, d], damage_defenses: [a, b, c, d] },
  } as Parameters<typeof computeCharacterSheet>[1]);
  assert.deepEqual(result.damage_defenses, {
    [a!]: "immunity",
    [b!]: "immunity",
    [d!]: "resistance",
  });
  assert.deepEqual(result.condition_defenses, { [a!]: "vulnerability" });
  assert.equal(result.defense_sources.damage_defenses[d!]?.value, "all");
  assert.equal(result.defense_sources.damage_defenses[b!]?.value, b);
});

test("equipment capacities are numerical statistics including unlimited accessories", () => {
  const { equipment_capacity: base } = computeCharacterSheet(characterSheetSchema.parse(sheet));
  assert.equal(base.accessory.value, -1);
  assert.equal(base.held.value, 2);
  assert.equal(base.clothing.value, 1);
  const updated = characterSheetSchema.parse({
    ...sheet,
    custom: [
      {
        formula: "2",
        id: crypto.randomUUID(),
        operation: "add",
        target: "equipment_capacity.held",
      },
      {
        formula: "@held_capacity",
        id: crypto.randomUUID(),
        operation: "set_base",
        target: "equipment_capacity.gloves",
      },
    ],
  });
  const { equipment_capacity } = computeCharacterSheet(updated);
  assert.equal(equipment_capacity.held.value, 4);
  assert.equal(equipment_capacity.gloves.value, 4);
});

test("alter cannot grant missing or revoked inventory definitions", () => {
  const character = characterSheetSchema.parse({
    ...sheet,
    custom: [
      {
        id: crypto.randomUUID(),
        operation: "alter",
        target: "currencies",
        value: {
          abbreviation: { en: "DS" },
          color: "#e9ac33",
          id: "dragon",
          name: { en: "Dragon" },
          value_gp: 5,
          weight_g: 4,
        },
      },
    ],
  });
  const inventory = computeCharacterSheet(character).inventory;
  assert.ok(!inventory.currencies.some((coin) => coin.id === "dragon"));
});

test("coins retain separate balances and revocation never destroys them", () => {
  const parsed = characterSheetSchema.parse({
    ...sheet,
    inventory: { currency: { copper: 10, silver: 3, electrum: 1, gold: 2, platinum: 1 } },
  });
  const inventory = computeCharacterSheet(parsed).inventory;
  assert.deepEqual(
    inventory.currencies.map((c) => c.quantity),
    [10, 3, 1, 2, 1],
  );
  assert.equal(inventory.weight_g, 170);
  assert.equal(inventory.value_gp, 12.9);
  const revoked = characterSheetSchema.parse({
    ...parsed,
    custom: [
      { id: crypto.randomUUID(), operation: "revoke", target: "currencies", value: "platinum" },
    ],
  });
  const result = computeCharacterSheet(revoked).inventory;
  assert.equal(result.currencies.length, 4);
  assert.equal(result.weight_g, 160);
  assert.equal(result.value_gp, 2.9);
  const restored = characterSheetSchema.parse(
    JSON.parse(JSON.stringify({ ...revoked, custom: [] })),
  );
  assert.deepEqual(computeCharacterSheet(restored).inventory, inventory);
});

test("custom currency definitions respect conditions, order and origin", () => {
  const coin = {
    abbreviation: { en: "DS" },
    color: "#e9ac33",
    id: "dragon",
    name: { en: "Dragon" },
    value_gp: 5,
    weight_g: 4,
  };
  const grant = { operation: "grant", target: "currencies", value: coin };
  const id = crypto.randomUUID();
  const parsed = characterSheetSchema.parse({
    ...sheet,
    base: [grant],
    custom: [{ ...grant, condition: "@darkness", id, value: { ...coin, value_gp: 7 } }],
    inventory: { currency: { dragon: 3 } },
  });
  const inventory = computeCharacterSheet(parsed).inventory;
  assert.deepEqual(
    inventory.currencies.map((c) => c.id),
    ["copper", "silver", "electrum", "gold", "dragon", "platinum"],
  );
  assert.equal(inventory.weight_g, 12);
  assert.equal(inventory.value_gp, 21);
  assert.deepEqual(inventory.contributions.at(-1)?.origin, { id, kind: "custom" });
  assert.equal(
    computeCharacterSheet({ ...parsed, illumination: "bright_light" }).inventory.value_gp,
    15,
  );
});

test("coin balances must be nonnegative integers", () => {
  for (const gold of [-1, 0.5])
    assert.equal(
      characterSheetSchema.safeParse({ ...sheet, inventory: { currency: { gold } } }).success,
      false,
    );
});

test("turning off coin weight persists on the sheet and preserves balances and value", () => {
  const parsed = characterSheetSchema.parse({
    ...sheet,
    inventory: { currency: { gold: 7 }, track_coin_weight: false },
  });
  const restored = characterSheetSchema.parse(JSON.parse(JSON.stringify(parsed)));
  const { inventory } = computeCharacterSheet(restored);
  assert.equal(inventory.track_coin_weight, false);
  assert.equal(inventory.value_gp, 7);
  assert.equal(inventory.weight_g, 0);
  restored.inventory.track_coin_weight = true;
  assert.equal(computeCharacterSheet(restored).inventory.weight_g, 70);
});

test("attunement isolates one copy in its container and ends independently of equipment", () => {
  const stack = inventoryItemSchema.parse({
    container_id: crypto.randomUUID(),
    equipment_id: crypto.randomUUID(),
    id: crypto.randomUUID(),
    quantity: 3,
  });
  const id = crypto.randomUUID();
  const items = setInventoryItemState("attuned", [stack], stack.id, true, id);
  assert.deepEqual(items, [
    { ...stack, quantity: 2 },
    { ...stack, attuned: true, id, quantity: 1 },
  ]);
  assert.deepEqual(setInventoryItemState("attuned", items, id, false, crypto.randomUUID()), [
    stack,
  ]);
  assert.equal(inventoryItemSchema.safeParse({ ...stack, attuned: true }).success, false);
  const equipped = setInventoryItemState("equipped", items, id, true, crypto.randomUUID());
  const removed = setInventoryItemState("equipped", equipped, id, false, crypto.randomUUID());
  assert.equal(removed.find((i) => i.id === id)?.attuned, true);
  const replaced = setInventoryItemState("attuned", equipped, stack.id, true, crypto.randomUUID(), [
    id,
  ]);
  assert.equal(replaced.find((i) => i.id === id)?.equipped, true);
  assert.equal(replaced.find((i) => i.id === id)?.attuned, false);
  assert.equal(replaced.filter((i) => i.attuned).length, 1);
});

test("attunement uses the resource cost and a configurable maximum", () => {
  const equipment_id = crypto.randomUUID();
  const items = [true, false].map((attuned) => ({
    attuned,
    equipment_id,
    id: crypto.randomUUID(),
  }));
  const catalogue = {
    item: new Map([
      [equipment_id, { id: equipment_id, kind: "item", required_attunement_slots: 2 }],
    ]),
  } as unknown as Parameters<typeof computeCharacterSheet>[1];
  const parsed = characterSheetSchema.parse({ ...sheet, inventory: { items } });
  const result = computeCharacterSheet(parsed, catalogue);
  assert.equal(result.attunement.maximum.value, 3);
  assert.equal(result.attunement.used, 2);
  const changed = characterSheetSchema.parse({
    ...parsed,
    custom: [
      { formula: "1", id: crypto.randomUUID(), operation: "add", target: "attunement.maximum" },
    ],
  });
  assert.equal(computeCharacterSheet(changed, catalogue).attunement.maximum.value, 4);
});

test("equipment splits a single unit, replaces equipped items and merges on unequip", () => {
  const stack = inventoryItemSchema.parse({
    equipment_id: crypto.randomUUID(),
    id: crypto.randomUUID(),
    quantity: 3,
  });
  const id = crypto.randomUUID();
  const items = setInventoryItemState("equipped", [stack], stack.id, true, id);
  assert.deepEqual(items, [
    { ...stack, quantity: 2 },
    { ...stack, equipped: true, id, quantity: 1 },
  ]);
  const second = setInventoryItemState("equipped", items, stack.id, true, crypto.randomUUID(), [
    id,
  ]);
  assert.equal(second.length, 2);
  assert.equal(second.filter((x) => x.equipped).length, 1);
  assert.deepEqual(setInventoryItemState("equipped", items, id, false, crypto.randomUUID()), [
    stack,
  ]);
  assert.equal(inventoryItemSchema.safeParse({ ...stack, equipped: true }).success, false);
  const zero = { ...stack, quantity: 0 };
  assert.deepEqual(setInventoryItemState("equipped", [zero], stack.id, true, id), [zero]);
});

test("equipping from storage moves one unit to root and returning it clears its assignments", () => {
  const cart = { carried: false, id: crypto.randomUUID(), name: "Cart" };
  const stack = inventoryItemSchema.parse({
    container_id: cart.id,
    equipment_id: crypto.randomUUID(),
    id: crypto.randomUUID(),
    quantity: 2,
  });
  const id = crypto.randomUUID();
  const items = setInventoryItemState("equipped", [stack], stack.id, true, id);
  assert.equal(items[1]?.container_id, null);
  const { inventory } = characterSheetSchema.parse({
    ...sheet,
    inventory: { containers: [cart], items },
  });
  const moved = moveInventoryItem(
    inventory,
    {} as Parameters<typeof moveInventoryItem>[1],
    id,
    cart.id,
    crypto.randomUUID(),
  );
  assert.deepEqual(moved.items, [stack]);
});

test("identical inventory stacks merge, split on partial edits and rejoin the destination", () => {
  const sword = inventoryItemSchema.parse({
    equipment_id: crypto.randomUUID(),
    id: crypto.randomUUID(),
    quantity: 2,
  });
  const items = characterSheetSchema.parse({
    ...sheet,
    inventory: { items: [sword, { ...sword, id: crypto.randomUUID(), quantity: 1 }] },
  }).inventory.items;
  assert.deepEqual(items, [{ ...sword, quantity: 3 }]);
  const id = crypto.randomUUID();
  const split = editInventoryItem(items, sword.id, { name: "Dawn", notes: "" }, 1, id);
  assert.deepEqual(split, [sword, { ...sword, id, name: "Dawn", quantity: 1 }]);
  const renamed = editInventoryItem(split, id, { name: null, notes: "" }, 1, crypto.randomUUID());
  assert.deepEqual(renamed, items);
  const annotated = editInventoryItem(items, sword.id, { name: null, notes: "Special" }, 1, id);
  assert.equal(annotated.length, 2);
});

test("occupied containers stay separate until emptied and contents merge only in the same location", () => {
  const bag = inventoryItemSchema.parse({
    equipment_id: crypto.randomUUID(),
    id: crypto.randomUUID(),
  });
  const spare = { ...bag, id: crypto.randomUUID() };
  const inside = {
    ...bag,
    container_id: bag.id,
    equipment_id: crypto.randomUUID(),
    id: crypto.randomUUID(),
  };
  const outside = { ...inside, container_id: null, id: crypto.randomUUID() };
  const items = [bag, spare, inside, outside];
  assert.deepEqual(mergeInventoryItems(items), items);
  const moved = mergeInventoryItems(
    [bag, spare, { ...inside, container_id: null }, outside],
    items,
  );
  assert.deepEqual(moved, [
    { ...spare, quantity: 2 },
    { ...outside, quantity: 2 },
  ]);
});

test("inventory retains distinct instances, quantities and missing references", () => {
  const equipment_id = crypto.randomUUID();
  const missing = crypto.randomUUID();
  const items = [
    { equipment_id, id: crypto.randomUUID(), quantity: 3 },
    { equipment_id, id: crypto.randomUUID(), name: "Dawn" },
    { equipment_id: missing, id: crypto.randomUUID() },
  ];
  const parsed = characterSheetSchema.parse({ ...sheet, inventory: { items } });
  const weapon = { id: equipment_id, kind: "weapon", properties: ["two-handed"], weight: 500 };
  const catalogue = { weapon: new Map([[equipment_id, weapon]]) } as unknown as Parameters<
    typeof computeCharacterSheet
  >[1];
  const result = computeCharacterSheet(parsed, catalogue).inventory.items;
  assert.deepEqual(
    result.map((item) => item.weight_g),
    [1500, 500, 0],
  );
  assert.equal(result[1]?.name, "Dawn");
  assert.equal(result[0]?.resource, weapon);
  assert.equal(result[0]?.equipment_area, "held");
  assert.equal(result[0]?.equipment_cost, 2);
  assert.equal(result[2]?.equipment_id, missing);
  assert.equal(result[2]?.resource, undefined);
  assert.equal(computeCharacterSheet(parsed).inventory.items.length, 3);
  parsed.inventory.items[0]!.quantity = 0;
  const restored = characterSheetSchema.parse(JSON.parse(JSON.stringify(parsed)));
  const updated = computeCharacterSheet(restored, catalogue).inventory.items;
  assert.equal(updated[0]?.id, items[0]?.id);
  assert.equal(updated[0]?.quantity, 0);
  assert.equal(updated[0]?.weight_g, 0);
  assert.equal(updated[1]?.quantity, 1);
});

test("moving a stack into an empty bag splits one container and merges it back when emptied", () => {
  const equipment_id = crypto.randomUUID();
  const bag = inventoryItemSchema.parse({ equipment_id, id: crypto.randomUUID(), quantity: 3 });
  const torch = inventoryItemSchema.parse({
    equipment_id: crypto.randomUUID(),
    id: crypto.randomUUID(),
    quantity: 5,
  });
  const cart = { carried: false, id: crypto.randomUUID(), name: "Cart" };
  const { inventory } = characterSheetSchema.parse({
    ...sheet,
    inventory: { containers: [cart], items: [bag, torch] },
  });
  const catalogue = {
    item: new Map([
      [equipment_id, { container: { capacity: 1, weight_multiplier: 1 }, weight: 10 }],
      [torch.equipment_id, { weight: 2 }],
    ]),
  } as unknown as Parameters<typeof moveInventoryItem>[1];
  const compute = (value: typeof inventory) =>
    computeCharacterSheet(characterSheetSchema.parse({ ...sheet, inventory: value }), catalogue)
      .inventory;
  const split = crypto.randomUUID();
  assert.deepEqual(
    compute(inventory).groups.map((g) => g.id),
    [null, cart.id],
  );
  const singleId = crypto.randomUUID();
  const one = moveInventoryItem(inventory, catalogue, torch.id, bag.id, split, singleId);
  assert.equal(one.items.find((i) => i.id === torch.id)?.quantity, 4);
  assert.deepEqual(
    one.items.find((i) => i.id === singleId),
    { ...torch, container_id: split, id: singleId, quantity: 1 },
  );
  const two = moveInventoryItem(
    one,
    catalogue,
    torch.id,
    split,
    crypto.randomUUID(),
    crypto.randomUUID(),
  );
  assert.equal(two.items.find((i) => i.id === singleId)?.quantity, 2);
  assert.equal(two.items.find((i) => i.id === torch.id)?.quantity, 3);
  const packed = moveInventoryItem(inventory, catalogue, torch.id, bag.id, split);
  assert.deepEqual(
    compute(packed).groups.map((g) => g.id),
    [null, split, cart.id],
  );
  assert.equal(packed.items.find((i) => i.id === bag.id)?.quantity, 2);
  assert.equal(compute(packed).items.find((i) => i.id === split)?.occupied, true);
  assert.equal(compute(packed).groups[1]?.weight_g, 10);
  const stored = moveInventoryItem(packed, catalogue, split, cart.id, crypto.randomUUID());
  assert.equal(compute(stored).carried_weight_g, 20);
  const unpacked = moveInventoryItem(packed, catalogue, torch.id, null, crypto.randomUUID());
  assert.deepEqual(unpacked, inventory);
  assert.deepEqual(removeInventoryEntry(packed, torch.id).items, [bag]);
  const removed = removeInventoryEntry(stored, cart.id);
  assert.deepEqual(removed.items, packed.items);
  assert.equal(removed.containers.length, 0);
});

test("container moves reject cycles, non-containers, zero quantities and the current parent", () => {
  const equipment_id = crypto.randomUUID();
  const outer = inventoryItemSchema.parse({ equipment_id, id: crypto.randomUUID() });
  const inner = { ...outer, id: crypto.randomUUID(), container_id: outer.id };
  const zero = { ...outer, id: crypto.randomUUID(), quantity: 0 };
  const item = { ...outer, id: crypto.randomUUID(), equipment_id: crypto.randomUUID() };
  const { inventory } = characterSheetSchema.parse({
    ...sheet,
    inventory: { items: [outer, inner, zero, item] },
  });
  const catalogue = {
    item: new Map([[equipment_id, { container: { capacity: 100, weight_multiplier: 1 } }]]),
  } as unknown as Parameters<typeof moveInventoryItem>[1];
  assert.equal(inventoryDestinations(inventory, catalogue, outer.id).size, 0);
  assert.deepEqual([...inventoryDestinations(inventory, catalogue, inner.id).keys()], [null]);
  assert.equal(
    moveInventoryItem(inventory, catalogue, outer.id, inner.id, crypto.randomUUID()),
    inventory,
  );
});

test("nested containers apply their multiplier only to their contents and exclude stored items", () => {
  const bag = crypto.randomUUID();
  const pack = crypto.randomUUID();
  const cart = crypto.randomUUID();
  const object = crypto.randomUUID();
  const items = [
    { equipment_id: pack, id: pack },
    { container_id: pack, equipment_id: bag, id: bag },
    { container_id: bag, equipment_id: object, id: crypto.randomUUID(), quantity: 3 },
    { container_id: cart, equipment_id: object, id: crypto.randomUUID() },
  ];
  const inventory = { containers: [{ carried: false, id: cart, name: "Cart" }], items };
  const parsed = characterSheetSchema.parse({ ...sheet, inventory });
  const catalogue = {
    item: new Map([
      [pack, { container: { capacity: 15000, weight_multiplier: 1 }, weight: 500 }],
      [bag, { container: { capacity: 250000, weight_multiplier: 0 }, weight: 100 }],
      [object, { weight: 1000 }],
    ]),
  } as unknown as Parameters<typeof computeCharacterSheet>[1];
  const result = computeCharacterSheet(parsed, catalogue).inventory;
  assert.equal(result.carried_weight_g, 600);
  assert.deepEqual(
    result.groups.map((group) => group.weight_g),
    [600, 100, 3000, 1000],
  );
  const missing = computeCharacterSheet(parsed).inventory;
  assert.equal(missing.carried_weight_g, 0);
  assert.equal(missing.items.filter((item) => item.container_id === null).length, 3);
  assert.equal(
    characterSheetSchema.safeParse({
      ...sheet,
      inventory: { ...inventory, items: [{ ...items[0], container_id: bag }, ...items.slice(1)] },
    }).success,
    false,
  );
});

test("quick proficiency overrides replace each other without removing manual formulas or saves", () => {
  const skill = "skills.perception.proficiency";
  const save = "abilities.wisdom.save_proficiency";
  const parsed = characterSheetSchema.parse({
    ...sheet,
    custom: [{ formula: "1", id: crypto.randomUUID(), operation: "set_final", target: skill }],
  });
  const initial = setQuickProficiency(parsed.custom, save, 1);
  let custom = initial;
  for (const value of [0, 0.5, 1, 2] as const) {
    custom = setQuickProficiency(custom, skill, value);
    const restored = characterSheetSchema.parse({ ...parsed, custom });
    const computed = computeCharacterSheet(restored);
    assert.equal(restored.custom.length, 3);
    assert.equal(computed.skills.perception.proficiency.value, value);
    assert.equal(computed.abilities.wisdom.save_proficiency.value, 1);
  }
  const reset = setQuickProficiency(custom, skill, null);
  assert.deepEqual(reset, initial);
  assert.equal(
    computeCharacterSheet({ ...parsed, custom: reset }).skills.perception.proficiency.value,
    1,
  );
});

test("only the last active contribution for each trait applies", () => {
  const parsed = characterSheetSchema.parse({
    ...sheet,
    base: [
      { operation: "set", target: "size", value: "small" },
      { operation: "set", target: "alignment", value: "neutral_good" },
    ],
    custom: [
      { id: crypto.randomUUID(), operation: "set", target: "size", value: "large" },
      {
        condition: "@darkness",
        id: crypto.randomUUID(),
        operation: "set",
        target: "size",
        value: "huge",
      },
      { id: crypto.randomUUID(), operation: "set", target: "alignment", value: "chaotic_good" },
    ],
    illumination: "bright_light",
  });
  const result = computeCharacterSheet(parsed);
  assert.equal(result.size, "large");
  assert.equal(result.carrying_capacity.size, "large");
  assert.equal(result.alignment, "chaotic_good");
  assert.deepEqual(
    result.trait_contributions
      .filter((c) => c.target !== "carrying_capacity.size")
      .map((entry) => entry.status),
    ["superseded", "superseded", "applied", "condition_not_met", "applied"],
  );
  assert.equal(computeCharacterSheet({ ...parsed, illumination: "darkness" }).size, "huge");
  assert.equal(computeCharacterSheet({ ...parsed, custom: [] }).size, "small");
});

test("carrying and lifting limits use Strength and each carrying size", () => {
  const limits = {
    tiny: 60000,
    small: 120000,
    medium: 120000,
    large: 240000,
    huge: 480000,
    gargantuan: 960000,
  };
  for (const [value, limit] of Object.entries(limits)) {
    const character = characterSheetSchema.parse({
      ...sheet,
      base: [
        { operation: "set", target: "size", value },
        { formula: "16", operation: "set_base", target: "abilities.strength.score" },
      ],
    });
    const { carrying_capacity } = computeCharacterSheet(character);
    assert.equal(carrying_capacity.maximum.value, limit, value);
    assert.equal(carrying_capacity.drag_lift_push.value, limit * 2, value);
  }
  assert.equal(
    computeCharacterSheet(characterSheetSchema.parse(sheet)).carrying_capacity.maximum.value,
    undefined,
  );
});

test("conditional carrying size and additional carrying weight do not alter actual size or lifting bonuses", () => {
  const character = characterSheetSchema.parse({
    ...sheet,
    base: [
      { operation: "set", target: "size", value: "medium" },
      {
        condition: "@str >= 16",
        operation: "increase",
        target: "carrying_capacity.size",
        value: "1",
      },
      { formula: "16", operation: "set_base", target: "abilities.strength.score" },
      { formula: "5kg", operation: "add", target: "carrying_capacity.maximum" },
    ],
  });
  const result = computeCharacterSheet(character);
  assert.equal(result.size, "medium");
  assert.equal(result.carrying_capacity.size, "large");
  assert.equal(result.carrying_capacity.maximum.value, 245000);
  assert.equal(result.carrying_capacity.drag_lift_push.value, 480000);
});

test("carried weight includes tracked coins and treats missing weights as zero", () => {
  const character = characterSheetSchema.parse({
    ...sheet,
    inventory: {
      currency: { gold: 100 },
      items: [{ equipment_id: crypto.randomUUID(), id: crypto.randomUUID() }],
    },
  });
  const { carrying_capacity } = computeCharacterSheet(character);
  assert.equal(carrying_capacity.current, 1000);
  character.inventory.track_coin_weight = false;
  assert.equal(computeCharacterSheet(character).carrying_capacity.current, 0);
});

test("carrying size follows final size until explicitly set, and both respect size limits", () => {
  const parsed = characterSheetSchema.parse({
    ...sheet,
    base: [
      { operation: "set", target: "size", value: "medium" },
      { operation: "increase", target: "carrying_capacity.size", value: "1" },
      { operation: "decrease", target: "size", value: "1" },
    ],
  });
  const computed = computeCharacterSheet(parsed);
  assert.equal(computed.size, "small");
  assert.equal(computed.carrying_capacity.size, "medium");
  const changed = computeCharacterSheet(
    characterSheetSchema.parse({
      ...parsed,
      custom: [
        { id: crypto.randomUUID(), operation: "increase", target: "size", value: "5" },
        {
          id: crypto.randomUUID(),
          operation: "set",
          target: "carrying_capacity.size",
          value: "large",
        },
        {
          id: crypto.randomUUID(),
          operation: "decrease",
          target: "carrying_capacity.size",
          value: "5",
        },
      ],
    }),
  );
  assert.equal(changed.size, "gargantuan");
  assert.equal(changed.carrying_capacity.size, "tiny");
});

test("revoking a weapon filter ignores property order and preserves other proficiencies", () => {
  const armorId = crypto.randomUUID();
  const parsed = characterSheetSchema.parse({
    ...sheet,
    base: [
      {
        operation: "grant",
        target: "proficiencies.weapon_filter",
        value: { category: "martial", properties_any: ["finesse", "light"] },
      },
      {
        operation: "grant",
        target: "proficiencies.armor_ids",
        value: armorId,
      },
    ],
    custom: [
      {
        id: crypto.randomUUID(),
        operation: "revoke",
        target: "proficiencies.weapon_filter",
        value: { category: "martial", properties_any: ["light", "finesse"] },
      },
    ],
  });
  const { proficiencies } = computeCharacterSheet(parsed);
  assert.equal(proficiencies.weapon_filter.length, 0);
  assert.equal(proficiencies.armors[0]?.value, armorId);
  assert.deepEqual(
    computeCharacterSheet({ ...parsed, custom: [] }).proficiencies.weapon_filter[0]?.value,
    { category: "martial", properties_any: ["finesse", "light"] },
  );
});

test("editing base ability scores preserves conditional sets, bonuses and custom contributions", () => {
  const character = characterSheetSchema.parse({
    ...sheet,
    base: [
      { formula: "13", operation: "set_base", target: "abilities.strength.score" },
      {
        condition: "@level > 5",
        formula: "18",
        operation: "set_base",
        target: "abilities.strength.score",
      },
      { formula: "1", operation: "add", target: "abilities.dexterity.score" },
    ],
    custom: [
      {
        formula: "2",
        id: crypto.randomUUID(),
        operation: "add",
        target: "abilities.strength.score",
      },
    ],
  });
  assert.equal(
    baseAbilityScores(character.base).find((s) => s.ability === "strength")?.value,
    "13",
  );
  const base = updateBaseAbilityScores(character.base, { dexterity: 12, strength: 15 });
  assert.deepEqual(base.slice(2), character.base.slice(1));
  const result = computeCharacterSheet({ ...character, base });
  assert.equal(result.abilities.strength.score.value, 17);
  assert.equal(result.abilities.dexterity.score.value, 13);
  assert.equal(character.base.length, 3);
});
