import { z } from "zod";
import { actionOptionSchema } from "../resources/action-options/action-option";
import { actionSchema } from "../resources/actions/action";
import { attitudeSchema } from "../resources/attitudes/attitude";
import { backgroundSchema } from "../resources/backgrounds/background";
import { calendarSchema } from "../resources/calendars/calendar";
import { campaignSessionSchema } from "../resources/campaign-sessions/campaign-session";
import { characterClassSchema } from "../resources/character-classes/character-class";
import { characterOptionTypeSchema } from "../resources/character-option-types/character-option-type";
import { characterOptionSchema } from "../resources/character-options/character-option";
import { characterSubclassSchema } from "../resources/character-subclasses/character-subclass";
import { chronicleEntrySchema } from "../resources/chronicle-entries/chronicle-entry";
import { creatureConditionSchema } from "../resources/creature-conditions/creature-condition";
import { creatureFamilySchema } from "../resources/creature-families/creature-family";
import { creatureTagSchema } from "../resources/creature-tags/creature-tag";
import { creatureSchema } from "../resources/creatures/creature";
import { damageTypeSchema } from "../resources/damage-types/damage-type";
import { deitySchema } from "../resources/deities/deity";
import { deityDomainSchema } from "../resources/deity-domains/deity-domain";
import { armorSchema } from "../resources/equipment/armors/armor";
import { itemSchema } from "../resources/equipment/items/item";
import { toolSchema } from "../resources/equipment/tools/tool";
import { weaponSchema } from "../resources/equipment/weapons/weapon";
import { eraSchema } from "../resources/eras/era";
import { factionSchema } from "../resources/factions/faction";
import { featSchema } from "../resources/feats/feat";
import { featureSchema } from "../resources/features/feature";
import { hazardSchema } from "../resources/hazards/hazard";
import { languageSchema } from "../resources/languages/language";
import { armorModifierSchema } from "../resources/modifiers/equipment/armors/armor-modifier";
import { itemModifierSchema } from "../resources/modifiers/equipment/items/item-modifier";
import { toolModifierSchema } from "../resources/modifiers/equipment/tools/tool-modifier";
import { weaponModifierSchema } from "../resources/modifiers/equipment/weapons/weapon-modifier";
import { mountSchema } from "../resources/mounts/mount";
import { npcSchema } from "../resources/npcs/npc";
import { pcSchema } from "../resources/pcs/pc";
import { placeSchema } from "../resources/places/place";
import { planeSchema } from "../resources/planes/plane";
import { relicSchema } from "../resources/relics/relic";
import { validVariantParents } from "../resources/resource-variants";
import { serviceSchema } from "../resources/services/service";
import { speciesSchema } from "../resources/species/species";
import { spellSchema } from "../resources/spells/spell";
import { vehicleSchema } from "../resources/vehicles/vehicle";
import { weaponMasterySchema } from "../resources/weapon-masteries/weapon-mastery";
import { resourceRelationsSchema } from "./resource-relations";
import {
  type RelationEndpointUpdate,
  type RelationResourceEndpoint,
  updateResourceRelations,
} from "./resource-relations";
import { type Source, sourceSchema } from "./source";
import type { Resource } from "../resources/resource";
import type { ResourceKind } from "../types/resource-kind";

//------------------------------------------------------------------------------
// Source Bundle Resources
//------------------------------------------------------------------------------

export const sourceBundleResourcesSchema = z
  .object({
    action_options: actionOptionSchema.array().default([]),
    actions: actionSchema.array().default([]),
    armor_modifiers: armorModifierSchema.array().default([]),
    armors: armorSchema.array().default([]),
    attitudes: attitudeSchema.array().default([]),
    backgrounds: backgroundSchema.array().default([]),
    calendars: calendarSchema.array().default([]),
    campaign_sessions: campaignSessionSchema.array().default([]),
    character_classes: characterClassSchema.array().default([]),
    character_options: characterOptionSchema.array().default([]),
    character_option_types: characterOptionTypeSchema.array().default([]),
    character_subclasses: characterSubclassSchema.array().default([]),
    chronicle_entries: chronicleEntrySchema.array().default([]),
    creature_tags: creatureTagSchema.array().default([]),
    creatures: creatureSchema.array().default([]),
    creature_conditions: creatureConditionSchema.array().default([]),
    creature_families: creatureFamilySchema.array().default([]),
    damage_types: damageTypeSchema.array().default([]),
    deities: deitySchema.array().default([]),
    deity_domains: deityDomainSchema.array().default([]),
    eras: eraSchema.array().default([]),
    factions: factionSchema.array().default([]),
    feats: featSchema.array().default([]),
    features: featureSchema.array().default([]),
    hazards: hazardSchema.array().default([]),
    item_modifiers: itemModifierSchema.array().default([]),
    items: itemSchema.array().default([]),
    languages: languageSchema.array().default([]),
    mounts: mountSchema.array().default([]),
    npcs: npcSchema.array().default([]),
    pcs: pcSchema.array().default([]),
    places: placeSchema.array().default([]),
    planes: planeSchema.array().default([]),
    relics: relicSchema.array().default([]),
    services: serviceSchema.array().default([]),
    species: speciesSchema.array().default([]),
    spells: spellSchema.array().default([]),
    tool_modifiers: toolModifierSchema.array().default([]),
    tools: toolSchema.array().default([]),
    vehicles: vehicleSchema.array().default([]),
    weapon_masteries: weaponMasterySchema.array().default([]),
    weapon_modifiers: weaponModifierSchema.array().default([]),
    weapons: weaponSchema.array().default([]),
  })
  .refine((resources) => validVariantParents((Object.values(resources) as Resource[][]).flat()), {
    message: "Invalid resource parent: mismatched kind or cyclic reference",
  });

//------------------------------------------------------------------------------
// Source Bundle Version
//------------------------------------------------------------------------------

export const sourceBundleVersion = 21;

//------------------------------------------------------------------------------
// Source Bundle Schema
//------------------------------------------------------------------------------

export const sourceBundleSchema = z.object({
  bundle_version: z.literal(sourceBundleVersion),
  relations: resourceRelationsSchema,
  resources: sourceBundleResourcesSchema,
  source: sourceSchema,
});

//------------------------------------------------------------------------------
// Source Bundle
//------------------------------------------------------------------------------

export type SourceBundle = z.infer<typeof sourceBundleSchema>;

//------------------------------------------------------------------------------
// Source Bundle Without Registry Metadata
//------------------------------------------------------------------------------

export const sourceBundleWithoutRegistrySchema = z.object({
  bundle_version: z.literal(sourceBundleVersion),
  relations: resourceRelationsSchema,
  resources: sourceBundleResourcesSchema,
  source: sourceSchema.omit({ registry: true }),
});

//------------------------------------------------------------------------------
// Source Bundle Without Registry
//------------------------------------------------------------------------------

export type SourceBundleWithoutRegistry = z.infer<typeof sourceBundleWithoutRegistrySchema>;

//------------------------------------------------------------------------------
// Source Bundle Export Options
//------------------------------------------------------------------------------

export type SourceBundleExportOptions = {
  includePrivate?: boolean;
};

//------------------------------------------------------------------------------
// Source Bundle Resource Key By Kind
//------------------------------------------------------------------------------

export const sourceBundleResourceKeyByKind = {
  action: "actions",
  action_option: "action_options",
  armor: "armors",
  armor_modifier: "armor_modifiers",
  attitude: "attitudes",
  background: "backgrounds",
  calendar: "calendars",
  campaign_session: "campaign_sessions",
  character_class: "character_classes",
  character_option: "character_options",
  character_option_type: "character_option_types",
  character_subclass: "character_subclasses",
  chronicle_entry: "chronicle_entries",
  creature: "creatures",
  creature_condition: "creature_conditions",
  creature_family: "creature_families",
  creature_tag: "creature_tags",
  damage_type: "damage_types",
  deity: "deities",
  deity_domain: "deity_domains",
  era: "eras",
  faction: "factions",
  feat: "feats",
  feature: "features",
  hazard: "hazards",
  item: "items",
  item_modifier: "item_modifiers",
  language: "languages",
  mount: "mounts",
  npc: "npcs",
  pc: "pcs",
  place: "places",
  plane: "planes",
  relic: "relics",
  service: "services",
  species: "species",
  spell: "spells",
  tool: "tools",
  tool_modifier: "tool_modifiers",
  vehicle: "vehicles",
  weapon: "weapons",
  weapon_mastery: "weapon_masteries",
  weapon_modifier: "weapon_modifiers",
} as const satisfies Record<ResourceKind, keyof SourceBundle["resources"]>;

//------------------------------------------------------------------------------
// Filter Source Bundle Resources
//------------------------------------------------------------------------------

export function filterSourceBundleResources(
  bundle: SourceBundle,
  { includePrivate = true }: SourceBundleExportOptions = {},
): SourceBundle {
  const resources = Object.fromEntries(
    Object.entries(bundle.resources).map(([key, resources]) => [
      key,
      resources.filter(
        (resource) => (includePrivate || resource.visibility !== "private") && !resource.is_virtual,
      ),
    ]),
  ) as SourceBundle["resources"];

  const remainingIdsByKind = new Map<ResourceKind, Set<string>>();
  for (const kind of Object.keys(sourceBundleResourceKeyByKind) as ResourceKind[]) {
    const key = sourceBundleResourceKeyByKind[kind];
    remainingIdsByKind.set(kind, new Set((resources[key] as Resource[]).map(({ id }) => id)));
  }

  const originalIdsByKind = new Map<ResourceKind, Set<string>>();
  for (const kind of Object.keys(sourceBundleResourceKeyByKind) as ResourceKind[]) {
    const key = sourceBundleResourceKeyByKind[kind];
    originalIdsByKind.set(kind, new Set((bundle.resources[key] as Resource[]).map(({ id }) => id)));
  }

  function endpointWasFiltered(kind: ResourceKind, resourceId: string): boolean {
    return (
      originalIdsByKind.get(kind)?.has(resourceId) === true &&
      remainingIdsByKind.get(kind)?.has(resourceId) !== true
    );
  }

  const relations = Object.fromEntries(
    Object.entries(bundle.relations).map(([group, rows]) => [
      group,
      rows.filter(
        (row) =>
          !endpointWasFiltered(row.resource_1_kind, row.resource_1_id) &&
          !endpointWasFiltered(row.resource_2_kind, row.resource_2_id),
      ),
    ]),
  ) as SourceBundle["relations"];

  return { ...bundle, relations, resources };
}

//------------------------------------------------------------------------------
// Can Access Private Resources
//------------------------------------------------------------------------------

export function canAccessPrivateResources(source: Source | undefined): boolean {
  return source?.registry?.access === "creator" || source?.registry?.access === "write";
}

//------------------------------------------------------------------------------
// Upsert Source Bundle Resource
//------------------------------------------------------------------------------

export function upsertSourceBundleResource<R extends Resource>(
  bundle: SourceBundle,
  resource: R,
): SourceBundle {
  if (resource.is_virtual) return bundle;

  const key = sourceBundleResourceKeyByKind[resource.kind];
  const resources = bundle.resources[key] as Resource[];
  const nextResources = resources.some(({ id }) => id === resource.id)
    ? resources.map((current) => (current.id === resource.id ? resource : current))
    : [...resources, resource];

  return {
    ...bundle,
    resources: {
      ...bundle.resources,
      [key]: nextResources,
    },
  };
}

//------------------------------------------------------------------------------
// Remove Source Bundle Resources
//------------------------------------------------------------------------------

export function removeSourceBundleResources(
  bundle: SourceBundle,
  kind: ResourceKind,
  resourceIds: string[],
): SourceBundle {
  const key = sourceBundleResourceKeyByKind[kind];
  const resourceIdSet = new Set(resourceIds);
  const resources = bundle.resources[key] as Resource[];
  const relations = Object.fromEntries(
    Object.entries(bundle.relations).map(([group, rows]) => [
      group,
      rows.filter(
        (row) =>
          !(row.resource_1_kind === kind && resourceIdSet.has(row.resource_1_id)) &&
          !(row.resource_2_kind === kind && resourceIdSet.has(row.resource_2_id)),
      ),
    ]),
  ) as SourceBundle["relations"];

  return {
    ...bundle,
    relations,
    resources: {
      ...bundle.resources,
      [key]: resources.filter(({ id }) => !resourceIdSet.has(id)),
    },
  };
}

//------------------------------------------------------------------------------
// Update Source Bundle Relations
//------------------------------------------------------------------------------

export function updateSourceBundleRelations(
  bundle: SourceBundle,
  endpoint: RelationResourceEndpoint,
  updates: RelationEndpointUpdate[],
): SourceBundle {
  return {
    ...bundle,
    relations: updateResourceRelations(bundle.relations, endpoint, updates),
  };
}
