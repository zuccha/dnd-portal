import type { ResourceKind } from "~/models/types/resource-kind";

//------------------------------------------------------------------------------
// Route
//------------------------------------------------------------------------------

export const Route = {
  _: "/",
  About: "/about",
  CharacterSheets: "/character-sheets",
  Guide: "/guide",
  PrintDeck: "/print-deck",
  ResourceDecks: "/decks",
  Resources: "/resources",
  ResourcesBestiary: "/resources/bestiary",
  ResourcesBestiaryMonsters: "/resources/creatures",
  ResourcesBestiaryFamilies: "/resources/creature-families",
  ResourcesBestiaryTags: "/resources/creature-tags",
  ResourcesBlocksFeatures: "/resources/features",
  ResourcesCampaign: "/resources/campaign",
  ResourcesCampaignPcs: "/resources/pcs",
  ResourcesCampaignSessions: "/resources/campaign-sessions",
  ResourcesCharacter: "/resources/character",
  ResourcesCharacterBackgrounds: "/resources/backgrounds",
  ResourcesCharacterClasses: "/resources/classes",
  ResourcesCharacterFeats: "/resources/feats",
  ResourcesCharacterOptions: "/resources/character-options",
  ResourcesCharacterOptionTypes: "/resources/character-option-types",
  ResourcesCharacterSpecies: "/resources/species",
  ResourcesCharacterSpells: "/resources/spells",
  ResourcesCharacterSubclasses: "/resources/subclasses",
  ResourcesChronology: "/resources/chronology",
  ResourcesChronologyCalendars: "/resources/calendars",
  ResourcesChronologyEntries: "/resources/chronicle-entries",
  ResourcesChronologyEras: "/resources/eras",
  ResourcesEquipment: "/resources/equipment",
  ResourcesEquipmentArmorModifiers: "/resources/armor-modifiers",
  ResourcesEquipmentArmors: "/resources/armors",
  ResourcesEquipmentItemModifiers: "/resources/item-modifiers",
  ResourcesEquipmentItems: "/resources/items",
  ResourcesEquipmentToolModifiers: "/resources/tool-modifiers",
  ResourcesEquipmentTools: "/resources/tools",
  ResourcesEquipmentWeaponMasteries: "/resources/weapon-masteries",
  ResourcesEquipmentWeaponModifiers: "/resources/weapon-modifiers",
  ResourcesEquipmentWeapons: "/resources/weapons",
  ResourcesMarket: "/resources/market",
  ResourcesMarketMounts: "/resources/mounts",
  ResourcesMarketServices: "/resources/services",
  ResourcesMarketVehicles: "/resources/vehicles",
  ResourcesRules: "/resources/rules",
  ResourcesRulesActionOptions: "/resources/action-options",
  ResourcesRulesActions: "/resources/actions",
  ResourcesRulesAttitudes: "/resources/attitudes",
  ResourcesRulesConditions: "/resources/conditions",
  ResourcesRulesDamageTypes: "/resources/damage-types",
  ResourcesRulesHazards: "/resources/hazards",
  ResourcesWorld: "/resources/world",
  ResourcesWorldDeities: "/resources/deities",
  ResourcesWorldDeityDomains: "/resources/deity-domains",
  ResourcesWorldFactions: "/resources/factions",
  ResourcesWorldLanguages: "/resources/languages",
  ResourcesWorldNpcs: "/resources/npcs",
  ResourcesWorldPlaces: "/resources/places",
  ResourcesWorldPlanes: "/resources/planes",
  ResourcesWorldRelics: "/resources/relics",
  Settings: "/settings",
  SignIn: "/sign-in",
  SignUp: "/sign-up",
  Sources: "/sources",
} as const;

export type Route = (typeof Route)[keyof typeof Route];

export const routes = Object.values(Route);

//------------------------------------------------------------------------------
// Route By Kind
//------------------------------------------------------------------------------

export const RouteByKind = {
  action: Route.ResourcesRulesActions,
  action_option: Route.ResourcesRulesActionOptions,
  armor: Route.ResourcesEquipmentArmors,
  armor_modifier: Route.ResourcesEquipmentArmorModifiers,
  attitude: Route.ResourcesRulesAttitudes,
  background: Route.ResourcesCharacterBackgrounds,
  calendar: Route.ResourcesChronologyCalendars,
  campaign_session: Route.ResourcesCampaignSessions,
  character_class: Route.ResourcesCharacterClasses,
  character_option: Route.ResourcesCharacterOptions,
  character_option_type: Route.ResourcesCharacterOptionTypes,
  character_subclass: Route.ResourcesCharacterSubclasses,
  chronicle_entry: Route.ResourcesChronologyEntries,
  creature: Route.ResourcesBestiaryMonsters,
  creature_condition: Route.ResourcesRulesConditions,
  damage_type: Route.ResourcesRulesDamageTypes,
  creature_family: Route.ResourcesBestiaryFamilies,
  creature_tag: Route.ResourcesBestiaryTags,
  deity: Route.ResourcesWorldDeities,
  deity_domain: Route.ResourcesWorldDeityDomains,
  era: Route.ResourcesChronologyEras,
  faction: Route.ResourcesWorldFactions,
  feat: Route.ResourcesCharacterFeats,
  feature: Route.ResourcesBlocksFeatures,
  hazard: Route.ResourcesRulesHazards,
  item: Route.ResourcesEquipmentItems,
  item_modifier: Route.ResourcesEquipmentItemModifiers,
  language: Route.ResourcesWorldLanguages,
  mount: Route.ResourcesMarketMounts,
  npc: Route.ResourcesWorldNpcs,
  pc: Route.ResourcesCampaignPcs,
  place: Route.ResourcesWorldPlaces,
  plane: Route.ResourcesWorldPlanes,
  relic: Route.ResourcesWorldRelics,
  service: Route.ResourcesMarketServices,
  species: Route.ResourcesCharacterSpecies,
  spell: Route.ResourcesCharacterSpells,
  tool: Route.ResourcesEquipmentTools,
  tool_modifier: Route.ResourcesEquipmentToolModifiers,
  vehicle: Route.ResourcesMarketVehicles,
  weapon: Route.ResourcesEquipmentWeapons,
  weapon_mastery: Route.ResourcesEquipmentWeaponMasteries,
  weapon_modifier: Route.ResourcesEquipmentWeaponModifiers,
} satisfies Record<ResourceKind, Route>;

//------------------------------------------------------------------------------
// Source Settings Route
//------------------------------------------------------------------------------

export function sourceSettingsRoute(sourceId: string): string {
  return `${Route.Sources}/${sourceId}`;
}

//------------------------------------------------------------------------------
// Resource Detail Route
//------------------------------------------------------------------------------

export function resourceDetailRoute(kind: ResourceKind, resourceId: string): string {
  return `${RouteByKind[kind]}/${encodeURIComponent(resourceId)}`;
}

//------------------------------------------------------------------------------
// Resource Deck Route
//------------------------------------------------------------------------------

export function resourceDeckRoute(deckId: string): string {
  return `${Route.ResourceDecks}/${encodeURIComponent(deckId)}`;
}

//------------------------------------------------------------------------------
// Character Sheet Route
//------------------------------------------------------------------------------

export function characterSheetRoute(sheetId: string): string {
  return `${Route.CharacterSheets}/${encodeURIComponent(sheetId)}`;
}
