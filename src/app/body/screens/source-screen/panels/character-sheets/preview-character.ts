import { characterSheetSchema } from "~/models/character-sheets/character-sheet";
import { createLocalStore } from "~/store/local-store";
import { createUuid } from "~/utils/uuid";

//------------------------------------------------------------------------------
// Preview Character
//------------------------------------------------------------------------------

export const previewCharacter = characterSheetSchema.parse({
  age: 112,
  background_id: "0bb031db-8086-439a-9800-ab23ae51caee",
  base: [],
  classes: [
    {
      class_id: "b86b8814-e0e9-43ac-ab4c-1b86bd7780b2",
      level: 5,
      subclass_id: "ea9f5b20-6de2-459b-abb7-e19c9b49976a",
    },
  ],
  height_cm: 132,
  id: createUuid(),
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
