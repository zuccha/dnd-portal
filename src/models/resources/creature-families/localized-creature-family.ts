import { useMemo } from "react";
import z from "zod";
import { heading } from "~/ui/rich-text-page";
import { useTranslateCreatureHabitat } from "../../types/creature-habitat";
import { useTranslateCreatureTreasure } from "../../types/creature-treasure";
import { creatureStore } from "../creatures/creature-store";
import {
  type ResourceLocalizationContext,
  formatDescription,
  localizeResource,
  localizeResourceText,
  localizedFieldSchema,
  localizedResourceLinkSchema,
  localizedResourceSchema,
  useResourceLocalizationContext,
} from "../localized-resource";
import { planeStore } from "../planes/plane-store";
import { serializeResourceLink } from "../resource-link";
import { type CreatureFamily, creatureFamilySchema } from "./creature-family";

//------------------------------------------------------------------------------
// Localized Creature Family Link
//------------------------------------------------------------------------------

const localizedCreatureFamilyLinkSchema = localizedResourceLinkSchema(
  z.enum(["creature", "plane"]),
);

//------------------------------------------------------------------------------
// Localized Creature Family List Field
//------------------------------------------------------------------------------

const localizedCreatureFamilyListFieldSchema = localizedFieldSchema.extend({
  resources: z.array(localizedCreatureFamilyLinkSchema),
});

//------------------------------------------------------------------------------
// Localized Creature Family
//------------------------------------------------------------------------------

export const localizedCreatureFamilySchema = localizedResourceSchema(
  creatureFamilySchema,
  z.literal("creature_family"),
).extend({
  habitats: localizedFieldSchema,
  planes: localizedCreatureFamilyListFieldSchema,
  treasures: localizedFieldSchema,
});

//------------------------------------------------------------------------------
// Localized Creature Family
//------------------------------------------------------------------------------

export type LocalizedCreatureFamily = z.infer<typeof localizedCreatureFamilySchema>;

//------------------------------------------------------------------------------
// Creature Family Localization Context
//------------------------------------------------------------------------------

type CreatureFamilyLocalizationContext = ResourceLocalizationContext & {
  creatureNames: string[];
  creatureResources: ReturnType<typeof creatureStore.useResources>;
  habitatNames: string[];
  planeNames: string[];
  treasureNames: string[];
};

const useCreatureResourceIds = creatureStore.useResourceIds;
const useCreatureResources = creatureStore.useResources;
const useLocalizedCreatureNames = creatureStore.useLocalizedResourceNames;
const useLocalizedPlaneNames = planeStore.useLocalizedResourceNames;

//------------------------------------------------------------------------------
// Use Creature Family Localization Context
//------------------------------------------------------------------------------

export function useCreatureFamilyLocalizationContext(
  family: CreatureFamily,
): CreatureFamilyLocalizationContext {
  const context = useResourceLocalizationContext(i18nContext);
  const creatureIds = useCreatureResourceIds(family.source_id);
  const creatureResources = useCreatureResources(creatureIds).filter(
    (creature) => creature.family_id === family.id,
  );
  const creatureNames = useLocalizedCreatureNames(creatureResources.map(({ id }) => id));
  const habitatTranslate = useTranslateCreatureHabitat(context.lang);
  const habitatNames = useMemo(
    () => family.habitats.map(habitatTranslate),
    [family.habitats, habitatTranslate],
  );
  const planeNames = useLocalizedPlaneNames(family.plane_ids);
  const treasureTranslate = useTranslateCreatureTreasure(context.lang);
  const treasureNames = useMemo(
    () => family.treasures.map(treasureTranslate),
    [family.treasures, treasureTranslate],
  );

  return useMemo(
    () => ({
      ...context,
      creatureNames,
      creatureResources,
      habitatNames,
      planeNames,
      treasureNames,
    }),
    [context, creatureNames, creatureResources, habitatNames, planeNames, treasureNames],
  );
}

//------------------------------------------------------------------------------
// Localize Creature Family
//------------------------------------------------------------------------------

export function localizeCreatureFamily(
  family: CreatureFamily,
  context: CreatureFamilyLocalizationContext,
): LocalizedCreatureFamily {
  const compareNames = (a: string, b: string) => a.localeCompare(b, context.lang);
  const createLinkField = (
    label: string,
    entries: { id: string; kind: "creature" | "plane" }[],
    names: string[],
  ) => {
    const resources = entries
      .flatMap(({ id, kind }, index) => {
        const name = names[index];
        return name ? [{ id, kind, name }] : [];
      })
      .sort((a, b) => compareNames(a.name, b.name));

    return {
      label,
      resources,
      value: resources.map(({ name }) => name).join(", "),
    };
  };

  const creatures = context.creatureResources
    .map((resource, index) => ({
      name: context.creatureNames[index] ?? "",
      resource,
    }))
    .filter(({ name }) => name)
    .sort((first, second) => first.name.localeCompare(second.name, context.lang));
  const localizedResource = localizeResource(family, context);
  const creatureSection = creatures.length
    ? `##${context.tp("creatures", creatures.length)}##\n${creatures
        .map(({ name, resource }) => `• ${serializeResourceLink(resource, name)}`)
        .join("\n")}`
    : "";
  const lairEffects = localizeResourceText(family.lair_effects, context);
  const description = formatDescription(
    localizedResource.description,
    lairEffects ? `${context.t("lair_effects")}\r${lairEffects}` : "",
    creatureSection,
  );
  const planes = family.plane_ids.map((id, index) => ({
    id,
    kind: "plane" as const,
    name: context.planeNames[index] ?? "",
  }));

  return {
    ...localizedResource,
    description,

    habitats: {
      label: context.tp("habitats", context.habitatNames.length),
      value: [...context.habitatNames].sort(compareNames).join(", "),
    },
    planes: createLinkField(
      context.tp("planes", family.plane_ids.length),
      planes,
      planes.map(({ name }) => name),
    ),
    treasures: {
      label: context.tp("treasures", context.treasureNames.length),
      value: [...context.treasureNames].sort(compareNames).join(", "),
    },
  };
}

//------------------------------------------------------------------------------
// I18n Context
//------------------------------------------------------------------------------

const i18nContext = {
  "creatures/*": { en: "Creatures", it: "Creature" },
  "creatures/1": { en: "Creature", it: "Creatura" },
  "habitats/*": { en: "Habitats", it: "Habitat" },
  "habitats/1": { en: "Habitat", it: "Habitat" },
  "lair_effects": { en: heading("Lair Effects"), it: heading("Effetti della Tana") },
  "planes/*": { en: "Planes", it: "Piani" },
  "planes/1": { en: "Plane", it: "Piano" },
  "treasures/*": { en: "Treasures", it: "Tesori" },
  "treasures/1": { en: "Treasure", it: "Tesoro" },
};
