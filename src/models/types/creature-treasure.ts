import { z } from "zod";
import { createTypeTranslationHooks } from "./_base";

//------------------------------------------------------------------------------
// Creature Treasure
//------------------------------------------------------------------------------

export const creatureTreasureSchema = z.enum([
  "any",
  "individual",
  "arcana",
  "armaments",
  "relics",
  "implements",
]);

export const creatureTreasures = creatureTreasureSchema.options;

export type CreatureTreasure = z.infer<typeof creatureTreasureSchema>;

//------------------------------------------------------------------------------
// Creature Treasure Hooks
//------------------------------------------------------------------------------

export const {
  useSortedOptions: useCreatureTreasureOptions,
  useTranslate: useTranslateCreatureTreasure,
} = createTypeTranslationHooks(
  creatureTreasures,
  {
    any: { en: "Any", it: "Qualsiasi" },
    arcana: { en: "Arcana", it: "Arcano" },
    armaments: { en: "Armaments", it: "Armamenti" },
    implements: { en: "Implements", it: "Strumenti" },
    individual: { en: "Individual", it: "Individuale" },
    relics: { en: "Relics", it: "Reliquie" },
  },
  undefined,
  { first: ["any"] },
);
