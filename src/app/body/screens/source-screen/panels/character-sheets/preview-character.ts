import { z } from "zod";
import { characterSheetSchema } from "~/models/character-sheets/character-sheet";
import { createLocalStore } from "~/store/local-store";
import { createUuid } from "~/utils/uuid";

//------------------------------------------------------------------------------
// Fighter Class
//------------------------------------------------------------------------------

const fighterId = "b86b8814-e0e9-43ac-ab4c-1b86bd7780b2";

//------------------------------------------------------------------------------
// Preview Containers
//------------------------------------------------------------------------------

const inventoryIds = {
  bag: createUuid(),
  cart: createUuid(),
  pack: createUuid(),
  pouch: createUuid(),
  quiver: createUuid(),
};

//------------------------------------------------------------------------------
// Preview Character
//------------------------------------------------------------------------------

const brunilde = characterSheetSchema.parse({
  background: {
    ability_increases: { dexterity: 1, strength: 2 },
    equipment_indices: [0],
    id: "0bb031db-8086-439a-9800-ab23ae51caee",
    tool_variant_id: "79e5e3c2-263d-4d2b-8357-8211c8e9d041",
  },
  base: [
    { formula: "112", operation: "set_base", target: "age" },
    { formula: "132", operation: "set_base", target: "height_cm" },
    { formula: "78000", operation: "set_base", target: "weight_g" },
    { operation: "set", target: "alignment", value: "lawful_good" },
    {
      operation: "vulnerability",
      target: "condition_defenses",
      value: "59c0bb45-edcb-43be-b5e9-b8a3da981b01",
    },
    {
      operation: "resistance",
      target: "condition_defenses",
      value: "59c0bb45-edcb-43be-b5e9-b8a3da981b04",
    },
    {
      operation: "resistance",
      target: "damage_defenses",
      value: "e7f365c8-88e0-5f60-8b93-007a0a7c1204",
    },
    {
      operation: "grant",
      target: "proficiencies.language_ids",
      value: "48c1436d-1a47-4d82-8ebb-ca52d34c87ff",
    },
    {
      operation: "grant",
      target: "proficiencies.language_ids",
      value: "0cb8f58f-b25c-4b26-a412-e7b901e65881",
    },
    {
      operation: "grant",
      target: "proficiencies.language_ids",
      value: "ee68b22d-36a3-42ec-9af3-bbb410c16b36",
    },
    { formula: "15", operation: "set_base", target: "abilities.strength.score" },
    { formula: "13", operation: "set_base", target: "abilities.dexterity.score" },
    { formula: "14", operation: "set_base", target: "abilities.constitution.score" },
    { formula: "10", operation: "set_base", target: "abilities.intelligence.score" },
    { formula: "12", operation: "set_base", target: "abilities.wisdom.score" },
    { formula: "8", operation: "set_base", target: "abilities.charisma.score" },
    {
      formula: "1",
      operation: "set_base_if_better",
      target: "abilities.strength.save_proficiency",
    },
    {
      formula: "1",
      operation: "set_base_if_better",
      target: "abilities.constitution.save_proficiency",
    },
    { formula: "1", operation: "set_base_if_better", target: "skills.insight.proficiency" },
    { formula: "1", operation: "set_base_if_better", target: "skills.perception.proficiency" },
  ],
  custom: [
    { id: createUuid(), operation: "disadvantage", target: "initiative" },
    { id: createUuid(), operation: "advantage", target: "skills.athletics.modifier" },
    {
      formula: "1d4",
      id: createUuid(),
      operation: "add_dice",
      target: "abilities.constitution.save",
    },
    {
      formula: "1d4",
      id: createUuid(),
      operation: "subtract_dice",
      target: "skills.stealth.modifier",
    },
  ],
  hit_points: { current: 41, temporary: 0 },
  id: createUuid(),
  inventory: {
    currency: { copper: 12, gold: 45, silver: 30 },
    items: [
      { equipment_id: "4157f2ab-ee6c-4800-945a-04416dc4e81c", id: inventoryIds.pack },
      {
        container_id: inventoryIds.pack,
        equipment_id: "5edf8a5d-fc1c-4db8-9a0f-bc4d19c81f6c",
        id: inventoryIds.pouch,
      },
      { equipment_id: "b9dbb1de-e5cf-4567-8cf4-2d2ed936d99e", id: createUuid(), quantity: 1 },
      {
        equipment_id: "4f9c298f-8c19-4fea-ab5c-cb86601e02a7",
        equipped: true,
        id: createUuid(),
        quantity: 1,
      },
      { equipment_id: "2f827c40-2bca-438c-82af-d985480eeaee", id: createUuid(), quantity: 1 },
      { equipment_id: "25dde4fe-6950-4e1b-a148-c23d10a1f70f", id: createUuid(), quantity: 4 },
      {
        container_id: inventoryIds.pouch,
        equipment_id: "79e5e3c2-263d-4d2b-8357-8211c8e9d041",
        id: createUuid(),
        quantity: 1,
      },
      {
        container_id: inventoryIds.pack,
        equipment_id: "eeb151a8-c626-40e1-b695-702c06c6861b",
        id: createUuid(),
        quantity: 5,
      },
      { equipment_id: "ceba1304-c60d-4c9c-8db5-5829845810d9", id: createUuid(), quantity: 6 },
      {
        container_id: inventoryIds.pack,
        equipment_id: "0a8b3c67-e43a-40c5-a534-8a3b2e7cf0f0",
        id: createUuid(),
        quantity: 1,
      },
    ],
  },
  levels: [
    { class_id: fighterId, hit_points: 10, hit_points_method: "maximum" },
    { class_id: fighterId, hit_points: 8, hit_points_method: "roll" },
    {
      class_id: fighterId,
      hit_points: 6,
      hit_points_method: "average",
      subclass_id: "ea9f5b20-6de2-459b-abb7-e19c9b49976a",
    },
    { class_id: fighterId, hit_points: 9, hit_points_method: "roll" },
    { class_id: fighterId, hit_points: 6, hit_points_method: "average" },
  ],
  name: "Brunilde Ferrodiroccia",
  source_id: "3bfdf6f7-780e-4d78-8db5-b0d5d05ab6f6",
  species: { id: "fc31c7cf-3aac-42dd-9296-381fdce2e317" },
});

//------------------------------------------------------------------------------
// Rogue 7 / Wizard 5
//------------------------------------------------------------------------------

const elara = characterSheetSchema.parse({
  background: {
    ability_increases: { intelligence: 2, wisdom: 1 },
    equipment_indices: [1],
    id: "d8969c76-7d15-4f24-ad19-58396521c83c",
  },
  base: [
    { formula: "93", operation: "set_base", target: "age" },
    { formula: "171", operation: "set_base", target: "height_cm" },
    { formula: "59000", operation: "set_base", target: "weight_g" },
    { operation: "set", target: "alignment", value: "chaotic_good" },
    {
      operation: "immunity",
      target: "condition_defenses",
      value: "59c0bb45-edcb-43be-b5e9-b8a3da981b01",
    },
    {
      operation: "vulnerability",
      target: "condition_defenses",
      value: "59c0bb45-edcb-43be-b5e9-b8a3da981b03",
    },
    {
      operation: "resistance",
      target: "condition_defenses",
      value: "59c0bb45-edcb-43be-b5e9-b8a3da981b08",
    },
    {
      operation: "grant",
      target: "proficiencies.language_ids",
      value: "48c1436d-1a47-4d82-8ebb-ca52d34c87ff",
    },
    {
      operation: "grant",
      target: "proficiencies.language_ids",
      value: "4082dd6e-3992-44f3-801a-413e145c0f83",
    },
    {
      operation: "grant",
      target: "proficiencies.language_ids",
      value: "17ff8174-1388-4d00-9821-db7381d8daec",
    },
    { formula: "8", operation: "set_base", target: "abilities.strength.score" },
    { formula: "18", operation: "set_base", target: "abilities.dexterity.score" },
    { formula: "14", operation: "set_base", target: "abilities.constitution.score" },
    { formula: "16", operation: "set_base", target: "abilities.intelligence.score" },
    { formula: "12", operation: "set_base", target: "abilities.wisdom.score" },
    { formula: "10", operation: "set_base", target: "abilities.charisma.score" },
    {
      formula: "1",
      operation: "set_base_if_better",
      target: "abilities.dexterity.save_proficiency",
    },
    {
      formula: "1",
      operation: "set_base_if_better",
      target: "abilities.intelligence.save_proficiency",
    },
    { formula: "1", operation: "set_base_if_better", target: "skills.acrobatics.proficiency" },
    { formula: "2", operation: "set_base_if_better", target: "skills.arcana.proficiency" },
    { formula: "2", operation: "set_base_if_better", target: "skills.investigation.proficiency" },
    { formula: "2", operation: "set_base_if_better", target: "skills.perception.proficiency" },
    { formula: "2", operation: "set_base_if_better", target: "skills.sleight_of_hand.proficiency" },
    { formula: "2", operation: "set_base_if_better", target: "skills.stealth.proficiency" },
  ],
  custom: [
    { formula: "@speed", id: createUuid(), operation: "set_base", target: "speed.fly" },
    { id: createUuid(), operation: "advantage", target: "skills.stealth.modifier" },
    { formula: "1d6", id: createUuid(), operation: "add_dice", target: "skills.stealth.modifier" },
    {
      formula: "1d4",
      id: createUuid(),
      operation: "add_dice",
      target: "skills.perception.modifier",
    },
    {
      formula: "1d4",
      id: createUuid(),
      operation: "subtract_dice",
      target: "skills.perception.modifier",
    },
    { id: createUuid(), operation: "disadvantage", target: "abilities.strength.save" },
  ],
  hit_points: { current: 32, temporary: 8 },
  id: createUuid(),
  inventory: {
    currency: { electrum: 3, gold: 82, platinum: 4, silver: 6 },
    items: [
      { equipment_id: "c4ce2512-650e-47a3-8598-09c028886a58", id: inventoryIds.quiver },
      { equipment_id: "e1e8b770-46d8-4eaa-90e5-d575d622578e", id: createUuid(), quantity: 1 },
      { equipment_id: "ee7abfd7-e26d-4880-a645-380f47c460c8", id: createUuid(), quantity: 2 },
      { equipment_id: "5633d0e8-a467-43aa-b435-1cf749cec845", id: createUuid(), quantity: 1 },
      { equipment_id: "2959636d-47fd-494c-baae-7fb166ceeabe", id: createUuid(), quantity: 1 },
      { equipment_id: "015ef36b-1448-49a1-a241-cb575ff82cf0", id: createUuid(), quantity: 1 },
      {
        container_id: inventoryIds.quiver,
        equipment_id: "c4639697-819f-4da9-8fde-d8cf22b910be",
        id: createUuid(),
        quantity: 1,
      },
      { equipment_id: "9569d71c-4e23-4975-8789-a7324b28af42", id: createUuid(), quantity: 1 },
      { equipment_id: "0a8b3c67-e43a-40c5-a534-8a3b2e7cf0f0", id: createUuid(), quantity: 1 },
      { equipment_id: "eeb151a8-c626-40e1-b695-702c06c6861b", id: createUuid(), quantity: 4 },
    ],
  },
  levels: [
    ...Array.from({ length: 7 }, (_, i) => ({
      class_id: "9e6324a8-e184-4e37-8c55-d7fc30ddb428",
      hit_die_spent: i < 3,
      hit_points: i === 0 ? 8 : 5,
      hit_points_method: i === 0 ? "maximum" : "average",
      subclass_id: i === 2 ? "b20e5c9a-3dae-482d-b5c3-6c677c8a5e8c" : null,
    })),
    ...Array.from({ length: 5 }, (_, i) => ({
      class_id: "ad1653fb-2fed-4158-9a70-856ffad9224f",
      hit_die_spent: i === 0,
      hit_points: 4,
      hit_points_method: "average",
      subclass_id: i === 2 ? "7a561e00-cd59-47dc-af15-3d561c2097c7" : null,
    })),
  ],
  name: "Elara Vesper",
  source_id: brunilde.source_id,
  species: {
    choices: {
      "04332e30-7a56-4b9f-b442-3bb168b1562b": ["ff5b4ddc-37d3-4571-8e3f-76cd123e3bb5"],
      "01a6dc18-e8c2-47e0-bd47-6617f6c79f1a": ["intelligence"],
      "cdc677da-3b18-4743-8592-b737214a904f": ["insight"],
    },
    id: "4325758b-0079-48e8-bf8c-a71a141fd6fb",
  },
});

//------------------------------------------------------------------------------
// Elf Lineage Previews
//------------------------------------------------------------------------------

function elfPreview(name: string, lineage: string, level: number) {
  return characterSheetSchema.parse({
    ...elara,
    hit_points: { current: 3 + 7 * level, temporary: 0 },
    id: createUuid(),
    levels: elara.levels.slice(0, level),
    name,
    species: {
      ...elara.species,
      choices: {
        ...elara.species?.choices,
        "04332e30-7a56-4b9f-b442-3bb168b1562b": [lineage],
      },
    },
  });
}

//------------------------------------------------------------------------------
// Drow
//------------------------------------------------------------------------------

const drow = characterSheetSchema.parse({
  ...elfPreview("Neris", "a9c2e8a0-8acc-421f-bc20-5240723554ff", 3),
  background: {
    ability_increases: { dexterity: 2, intelligence: 1 },
    equipment_indices: [0],
    id: "f3e1ded8-af4a-43fd-899c-57c5720ec996",
  },
});

//------------------------------------------------------------------------------
// Wood Elf
//------------------------------------------------------------------------------

const woodElf = elfPreview("Silvan", "69a021ad-96ae-4764-9dbd-9ed9278b34c8", 5);

//------------------------------------------------------------------------------
// Barbarian 20
//------------------------------------------------------------------------------

const torven = characterSheetSchema.parse({
  background: {
    ...brunilde.background,
    ability_increases: { constitution: 1, strength: 2 },
    tool_variant_id: "5e021306-8d91-4a8f-b936-f2eb2b089fb3",
  },
  base: [
    { operation: "grant", target: "feats", value: "799f79da-f7f6-4101-8798-a604ba785b1f" },
    { formula: "46", operation: "set_base", target: "age" },
    { formula: "224", operation: "set_base", target: "height_cm" },
    { formula: "145000", operation: "set_base", target: "weight_g" },
    { operation: "set", target: "alignment", value: "true_neutral" },
    {
      operation: "immunity",
      target: "condition_defenses",
      value: "59c0bb45-edcb-43be-b5e9-b8a3da981b03",
    },
    {
      operation: "immunity",
      target: "condition_defenses",
      value: "59c0bb45-edcb-43be-b5e9-b8a3da981b04",
    },
    {
      operation: "grant",
      target: "proficiencies.language_ids",
      value: "48c1436d-1a47-4d82-8ebb-ca52d34c87ff",
    },
    {
      operation: "grant",
      target: "proficiencies.language_ids",
      value: "8b97bbc6-9039-4cd5-b4dd-1b99ff2d4747",
    },
    {
      operation: "grant",
      target: "proficiencies.language_ids",
      value: "ee68b22d-36a3-42ec-9af3-bbb410c16b36",
    },
    { formula: "18", operation: "set_base", target: "abilities.strength.score" },
    { formula: "14", operation: "set_base", target: "abilities.dexterity.score" },
    { formula: "19", operation: "set_base", target: "abilities.constitution.score" },
    { formula: "8", operation: "set_base", target: "abilities.intelligence.score" },
    { formula: "12", operation: "set_base", target: "abilities.wisdom.score" },
    { formula: "10", operation: "set_base", target: "abilities.charisma.score" },
    { formula: "10 + @dex_mod + @con_mod", operation: "set_base_if_better", target: "armor_class" },
    {
      formula: "1",
      operation: "set_base_if_better",
      target: "abilities.strength.save_proficiency",
    },
    {
      formula: "1",
      operation: "set_base_if_better",
      target: "abilities.constitution.save_proficiency",
    },
    { formula: "1", operation: "set_base_if_better", target: "skills.nature.proficiency" },
    { formula: "1", operation: "set_base_if_better", target: "skills.perception.proficiency" },
    { formula: "1", operation: "set_base_if_better", target: "skills.survival.proficiency" },
  ],
  feat_choices: {
    "base/799f79da-f7f6-4101-8798-a604ba785b1f": {
      "1c63cc7b-328b-4383-ae97-7d619397103f": ["dexterity"],
    },
  },
  hit_points: { current: 218, temporary: 0 },
  id: createUuid(),
  inventory: {
    containers: [{ carried: false, id: inventoryIds.cart, name: "Carro" }],
    currency: { gold: 172, platinum: 45 },
    items: [
      { equipment_id: "28148069-a646-4a23-99ba-51375596045e", id: inventoryIds.bag },
      { equipment_id: "13ba4c2f-3c8f-4e05-8420-b98f8264ef55", id: createUuid(), quantity: 1 },
      { equipment_id: "c10e65ec-4b81-4ce2-b697-cabf0cd8f27d", id: createUuid(), quantity: 2 },
      { equipment_id: "25dde4fe-6950-4e1b-a148-c23d10a1f70f", id: createUuid(), quantity: 4 },
      { equipment_id: "5e021306-8d91-4a8f-b936-f2eb2b089fb3", id: createUuid(), quantity: 1 },
      {
        container_id: inventoryIds.cart,
        equipment_id: "7a3b2964-ada2-400d-abe9-9cc638304ecb",
        id: createUuid(),
        quantity: 1,
      },
      {
        container_id: inventoryIds.bag,
        equipment_id: "eeb151a8-c626-40e1-b695-702c06c6861b",
        id: createUuid(),
        quantity: 8,
      },
      { equipment_id: "9bda5f30-eecb-43d2-8ae1-a0c1106250b9", id: createUuid(), quantity: 1 },
    ],
  },
  levels: Array.from({ length: 20 }, (_, i) => ({
    class_id: "15e27c30-d21e-4e8a-b9f7-3695d568fc51",
    hit_die_spent: i < 6,
    hit_points: i === 0 ? 12 : 7,
    hit_points_method: i === 0 ? "maximum" : "average",
    subclass_id: i === 2 ? "921929d8-afe2-4d15-b8f2-d9478eed3807" : null,
  })),
  name: "Torven Spezzamonti",
  source_id: brunilde.source_id,
  species: {
    choices: {
      "485f6147-1985-4e03-8f4a-be243be9f487": ["b3682705-4299-4b43-9ffa-da5c8b698543"],
    },
    id: "09d71d37-6fc9-4b5d-a405-9bcd0422659f",
  },
});

//------------------------------------------------------------------------------
// Dragonborn Preview
//------------------------------------------------------------------------------

const dragonborn = characterSheetSchema.parse({
  ...brunilde,
  base: brunilde.base
    .filter(
      (entry) =>
        !["age", "height_cm", "weight_g", "condition_defenses", "damage_defenses"].includes(
          entry.target,
        ),
    )
    .concat([
      { formula: "30", operation: "set_base", target: "age" },
      { formula: "190", operation: "set_base", target: "height_cm" },
      { formula: "100000", operation: "set_base", target: "weight_g" },
    ]),
  custom: [],
  id: createUuid(),
  levels: brunilde.levels.slice(0, 4),
  name: "Arjhan",
  species: {
    choices: {
      "41610b34-0358-444c-889b-e2ca3e7f8aca": ["fabbf246-79ac-4e9e-b4fe-6829455f6630"],
    },
    id: "599a2d99-a512-428f-a1d0-a2edd4e1fa59",
  },
});

//------------------------------------------------------------------------------
// Human Preview
//------------------------------------------------------------------------------

const human = characterSheetSchema.parse({
  background: brunilde.background,
  base: [
    ...brunilde.base.filter(
      ({ target }) =>
        !["age", "height_cm", "weight_g", "condition_defenses", "damage_defenses"].includes(target),
    ),
    { formula: "28", operation: "set_base", target: "age" },
    { formula: "178", operation: "set_base", target: "height_cm" },
    { formula: "76000", operation: "set_base", target: "weight_g" },
  ],
  feat_choices: {
    "61f7e882-b644-4496-bacf-86430617c4d1/df72cf1a-1503-45bc-8af4-2e8629203927/7b306fe5-9daa-435b-8fc6-3338cc28998d":
      {
        // Leave the third Skilled proficiency open to preview choice warnings.
        "7cac855f-c064-4b15-9b4d-efe05ca3b763": ["skill/stealth", "skill/investigation"],
      },
  },
  hit_points: { current: 30, temporary: 0 },
  id: createUuid(),
  inventory: {
    currency: { copper: 8, gold: 19, silver: 11 },
    items: [
      { equipment_id: "e0f24a99-4898-4fa0-a507-edc5611727c1", id: createUuid(), quantity: 1 },
      { equipment_id: "c7bde688-a390-48de-a432-d38313b26d6f", id: createUuid(), quantity: 1 },
      { equipment_id: "2959636d-47fd-494c-baae-7fb166ceeabe", id: createUuid(), quantity: 1 },
      { equipment_id: "c4639697-819f-4da9-8fde-d8cf22b910be", id: createUuid(), quantity: 1 },
      { equipment_id: "ceba1304-c60d-4c9c-8db5-5829845810d9", id: createUuid(), quantity: 3 },
      { equipment_id: "79e5e3c2-263d-4d2b-8357-8211c8e9d041", id: createUuid(), quantity: 1 },
    ],
  },
  levels: brunilde.levels.slice(0, 3),
  name: "Dario Valenti",
  source_id: brunilde.source_id,
  species: {
    choices: {
      "920eb9bb-b309-4ae1-b9dd-1b2abdfae200": ["survival"],
      "df72cf1a-1503-45bc-8af4-2e8629203927": ["7b306fe5-9daa-435b-8fc6-3338cc28998d"],
    },
    id: "61f7e882-b644-4496-bacf-86430617c4d1",
    size: "medium",
  },
});

//------------------------------------------------------------------------------
// Preview Characters
//------------------------------------------------------------------------------

export const previewCharacters = { brunilde, dragonborn, drow, elara, human, torven, woodElf };

//------------------------------------------------------------------------------
// Preview Character Selection
//------------------------------------------------------------------------------

export const previewKeySchema = z.enum([
  "brunilde",
  "dragonborn",
  "drow",
  "elara",
  "human",
  "torven",
  "woodElf",
]);
export type PreviewKey = z.infer<typeof previewKeySchema>;

//------------------------------------------------------------------------------
// Selected Preview Store
//------------------------------------------------------------------------------

export const { use: useSelectedPreview } = createLocalStore<PreviewKey>(
  "character-sheets.preview.selected",
  "brunilde",
  previewKeySchema.parse,
);

//------------------------------------------------------------------------------
// Preview Character Stores
//------------------------------------------------------------------------------

const { use: useHuman } = createLocalStore(
  "character-sheets.preview.human",
  human,
  characterSheetSchema.parse,
);

const { use: useDrow } = createLocalStore(
  "character-sheets.preview.drow",
  drow,
  characterSheetSchema.parse,
);
const { use: useWoodElf } = createLocalStore(
  "character-sheets.preview.wood-elf",
  woodElf,
  characterSheetSchema.parse,
);

const { use: useDragonborn } = createLocalStore(
  "character-sheets.preview.dragonborn",
  dragonborn,
  characterSheetSchema.parse,
);

const { use: useBrunilde } = createLocalStore("character-sheets.preview", brunilde, (value) =>
  characterSheetSchema.parse({
    background: brunilde.background,
    species: brunilde.species,
    ...z.looseObject({}).parse(value),
  }),
);

const { use: useElara } = createLocalStore("character-sheets.preview.elara", elara, (value) =>
  characterSheetSchema.parse({
    background: elara.background,
    species: elara.species,
    ...z.looseObject({}).parse(value),
  }),
);

const { use: useTorven } = createLocalStore("character-sheets.preview.torven", torven, (value) =>
  characterSheetSchema.parse({
    background: torven.background,
    species: torven.species,
    ...z.looseObject({}).parse(value),
  }),
);

//------------------------------------------------------------------------------
// Use Preview Character
//------------------------------------------------------------------------------

export function usePreviewCharacter(key: PreviewKey) {
  const sheets = {
    brunilde: useBrunilde(),
    dragonborn: useDragonborn(),
    drow: useDrow(),
    elara: useElara(),
    human: useHuman(),
    torven: useTorven(),
    woodElf: useWoodElf(),
  };
  return sheets[key];
}
