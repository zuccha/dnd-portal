import { characterSheetSchema } from "~/models/character-sheets/character-sheet";
import { createLocalStore } from "~/store/local-store";
import { createUuid } from "~/utils/uuid";

//------------------------------------------------------------------------------
// Preview Character
//------------------------------------------------------------------------------

export const previewCharacter = characterSheetSchema.parse({
  age: 112,
  base: [],
  height_cm: 132,
  id: createUuid(),
  name: "Brunilde Ferrodiroccia",
  shield_equipped: true,
  source_id: createUuid(),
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
