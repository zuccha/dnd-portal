import catalogue from "../../catalogue/catalogue";
import { matchesInclusion, matchesInclusionList } from "../resource-filtering";
import { createResourceStore } from "../resource-store";
import { creatureTranslationFields, defaultCreature } from "./creature";
import {
  creatureFiltersSchema,
  creatureOrderOptions,
  defaultCreatureFilters,
} from "./creature-filters";
import { localizeCreature, useCreatureLocalizationContext } from "./localized-creature";
import type { CreatureFamily } from "../creature-families/creature-family";

//------------------------------------------------------------------------------
// Creature Family Resource Store
//------------------------------------------------------------------------------

const creatureFamilyResourceStore = catalogue.createResourceStore("creature_family") as {
  getResource: (resourceId: string) => CreatureFamily | undefined;
};

//------------------------------------------------------------------------------
// Creature Store
//------------------------------------------------------------------------------

export const creatureStore = createResourceStore("creature", {
  defaultFilters: defaultCreatureFilters,
  defaultResource: defaultCreature,
  displayName: { en: "Creatures", it: "Creature" },
  filtersSchema: creatureFiltersSchema,
  matchesResource: (creature, filters) => {
    const family = creature.family_id
      ? creatureFamilyResourceStore.getResource(creature.family_id)
      : undefined;

    return (
      creature.challenge_rating >= filters.challenge_rating_minimum &&
      creature.challenge_rating <= filters.challenge_rating_maximum &&
      matchesInclusion(creature.alignment, filters.alignment) &&
      matchesInclusionList(creature.sizes, filters.sizes) &&
      matchesInclusion(creature.type, filters.types) &&
      matchesInclusionList(family?.habitats ?? [], filters.habitats) &&
      matchesInclusionList(family?.treasures ?? [], filters.treasures)
    );
  },
  orderOptions: creatureOrderOptions,
  translationFields: creatureTranslationFields,
  localizeResource: localizeCreature,
  useLocalizationContext: useCreatureLocalizationContext,
});
