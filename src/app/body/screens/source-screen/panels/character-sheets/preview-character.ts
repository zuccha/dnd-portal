import { characterSheetSchema } from "~/models/character-sheets/character-sheet";
import { createLocalStore } from "~/store/local-store";
import { createUuid } from "~/utils/uuid";

//------------------------------------------------------------------------------
// Fighter Class
//------------------------------------------------------------------------------

const fighterId = "b86b8814-e0e9-43ac-ab4c-1b86bd7780b2";

//------------------------------------------------------------------------------
// Preview Character
//------------------------------------------------------------------------------

export const previewCharacter = characterSheetSchema.parse({
  age: 112,
  background_id: "0bb031db-8086-439a-9800-ab23ae51caee",
  base: [
    { formula: "15", operation: "set", target: "abilities.strength.score" },
    { formula: "13", operation: "set", target: "abilities.dexterity.score" },
    { formula: "14", operation: "set", target: "abilities.constitution.score" },
    { formula: "10", operation: "set", target: "abilities.intelligence.score" },
    { formula: "12", operation: "set", target: "abilities.wisdom.score" },
    { formula: "8", operation: "set", target: "abilities.charisma.score" },
  ],
  height_cm: 132,
  hit_points: { current: 41, temporary: 0 },
  id: createUuid(),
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
  shield_equipped: true,
  source_id: "3bfdf6f7-780e-4d78-8db5-b0d5d05ab6f6",
  species_id: "fc31c7cf-3aac-42dd-9296-381fdce2e317",
  weight_g: 78000,
});

//------------------------------------------------------------------------------
// Preview Character Store
//------------------------------------------------------------------------------

export const { use: usePreviewCharacter } = createLocalStore(
  "character-sheets.preview",
  previewCharacter,
  characterSheetSchema.parse,
);
