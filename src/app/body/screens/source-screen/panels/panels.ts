import {
  AwardIcon,
  CalendarDaysIcon,
  CalendarRangeIcon,
  CornerDownRightIcon,
  DramaIcon,
  DnaIcon,
  EarthIcon,
  FootprintsIcon,
  GemIcon,
  FlagIcon,
  HandCoinsIcon,
  HammerIcon,
  HistoryIcon,
  HourglassIcon,
  ImageIcon,
  KeyRoundIcon,
  LanguagesIcon,
  MapPinIcon,
  PackageIcon,
  PawPrintIcon,
  SailboatIcon,
  SparklesIcon,
  ScrollTextIcon,
  SwordIcon,
  CircleAlertIcon,
  TagIcon,
  TriangleAlertIcon,
  UserGroupIcon,
  UserIcon,
  UserRoundKeyIcon,
  UserRoundIcon,
  UserStarIcon,
  WandSparklesIcon,
  ZapIcon,
  type LucideIcon,
  ShieldPlusIcon,
  DropletsIcon,
} from "lucide-react";
import { Route } from "~/navigation/routes";

//------------------------------------------------------------------------------
// Panel Item
//------------------------------------------------------------------------------

export type PanelItem = {
  Icon: LucideIcon;
  modifier?: boolean;
  route: Route;
};

const panelItem = <R extends Route>(
  route: R,
  Icon: LucideIcon,
  extra: Omit<PanelItem, "Icon" | "route"> = {},
) => ({
  Icon,
  route,
  ...extra,
});

//------------------------------------------------------------------------------
// Bestiary Panel Ids
//------------------------------------------------------------------------------

export const bestiaryPanelIds = [
  panelItem(Route.ResourcesBestiaryMonsters, PawPrintIcon),
  panelItem(Route.ResourcesBestiaryFamilies, UserGroupIcon),
  panelItem(Route.ResourcesBestiaryTags, TagIcon),
] as const;

//------------------------------------------------------------------------------
// Bestiary Panel Id
//------------------------------------------------------------------------------

export type BestiaryPanelId = (typeof bestiaryPanelIds)[number]["route"];

//------------------------------------------------------------------------------
// Campaign Panel Ids
//------------------------------------------------------------------------------

export const campaignPanelIds = [
  panelItem(Route.ResourcesCampaignPcs, UserRoundIcon),
  panelItem(Route.ResourcesCampaignSessions, CalendarRangeIcon),
] as const;

//------------------------------------------------------------------------------
// Campaign Panel Id
//------------------------------------------------------------------------------

export type CampaignPanelId = (typeof campaignPanelIds)[number]["route"];

//------------------------------------------------------------------------------
// Character Panel Ids
//------------------------------------------------------------------------------

export const characterPanelIds = [
  panelItem(Route.ResourcesCharacterClasses, UserIcon),
  panelItem(Route.ResourcesCharacterSubclasses, UserStarIcon),
  panelItem(Route.ResourcesCharacterBackgrounds, ImageIcon),
  panelItem(Route.ResourcesCharacterSpecies, DnaIcon),
  panelItem(Route.ResourcesCharacterFeats, AwardIcon),
  panelItem(Route.ResourcesBlocksFeatures, KeyRoundIcon),
  panelItem(Route.ResourcesCharacterSpells, ScrollTextIcon),
  panelItem(Route.ResourcesCharacterOptions, WandSparklesIcon),
  panelItem(Route.ResourcesCharacterOptionTypes, CornerDownRightIcon, { modifier: true }),
] as const;

//------------------------------------------------------------------------------
// Character Panel Id
//------------------------------------------------------------------------------

export type CharacterPanelId = (typeof characterPanelIds)[number]["route"];

//------------------------------------------------------------------------------
// Chronology Panel Ids
//------------------------------------------------------------------------------

export const chronologyPanelIds = [
  panelItem(Route.ResourcesChronologyEras, HourglassIcon),
  panelItem(Route.ResourcesChronologyCalendars, CalendarDaysIcon),
  panelItem(Route.ResourcesChronologyEntries, HistoryIcon),
] as const;

//------------------------------------------------------------------------------
// Chronology Panel Id
//------------------------------------------------------------------------------

export type ChronologyPanelId = (typeof chronologyPanelIds)[number]["route"];

//------------------------------------------------------------------------------
// Equipment Panel Ids
//------------------------------------------------------------------------------

export const equipmentPanelIds = [
  panelItem(Route.ResourcesEquipmentItems, PackageIcon),
  panelItem(Route.ResourcesEquipmentItemModifiers, CornerDownRightIcon, { modifier: true }),
  panelItem(Route.ResourcesEquipmentArmors, ShieldPlusIcon),
  panelItem(Route.ResourcesEquipmentArmorModifiers, CornerDownRightIcon, { modifier: true }),
  panelItem(Route.ResourcesEquipmentWeapons, SwordIcon),
  panelItem(Route.ResourcesEquipmentWeaponMasteries, CornerDownRightIcon, { modifier: true }),
  panelItem(Route.ResourcesEquipmentWeaponModifiers, CornerDownRightIcon, { modifier: true }),
  panelItem(Route.ResourcesEquipmentTools, HammerIcon),
  panelItem(Route.ResourcesEquipmentToolModifiers, CornerDownRightIcon, { modifier: true }),
] as const;

//------------------------------------------------------------------------------
// Equipment Panel Id
//------------------------------------------------------------------------------

export type EquipmentPanelId = (typeof equipmentPanelIds)[number]["route"];

//------------------------------------------------------------------------------
// Market Panel Ids
//------------------------------------------------------------------------------

export const marketPanelIds = [
  panelItem(Route.ResourcesMarketVehicles, SailboatIcon),
  panelItem(Route.ResourcesMarketMounts, FootprintsIcon),
  panelItem(Route.ResourcesMarketServices, HandCoinsIcon),
] as const;

//------------------------------------------------------------------------------
// Market Panel Id
//------------------------------------------------------------------------------

export type MarketPanelId = (typeof marketPanelIds)[number]["route"];

//------------------------------------------------------------------------------
// World Panel Ids
//------------------------------------------------------------------------------

export const worldPanelIds = [
  panelItem(Route.ResourcesWorldPlanes, EarthIcon),
  panelItem(Route.ResourcesWorldPlaces, MapPinIcon),
  panelItem(Route.ResourcesWorldFactions, FlagIcon),
  panelItem(Route.ResourcesWorldDeities, SparklesIcon),
  panelItem(Route.ResourcesWorldDeityDomains, CornerDownRightIcon, { modifier: true }),
  panelItem(Route.ResourcesWorldNpcs, UserRoundKeyIcon),
  panelItem(Route.ResourcesWorldRelics, GemIcon),
  panelItem(Route.ResourcesWorldLanguages, LanguagesIcon),
] as const;

//------------------------------------------------------------------------------
// World Panel Id
//------------------------------------------------------------------------------

export type WorldPanelId = (typeof worldPanelIds)[number]["route"];

//------------------------------------------------------------------------------
// Rules Panel IDs
//------------------------------------------------------------------------------

export const rulesPanelIds = [
  panelItem(Route.ResourcesRulesActions, ZapIcon),
  panelItem(Route.ResourcesRulesActionOptions, CornerDownRightIcon, { modifier: true }),
  panelItem(Route.ResourcesRulesAttitudes, DramaIcon),
  panelItem(Route.ResourcesRulesConditions, CircleAlertIcon),
  panelItem(Route.ResourcesRulesDamageTypes, DropletsIcon),
  panelItem(Route.ResourcesRulesHazards, TriangleAlertIcon),
] as const;

//------------------------------------------------------------------------------
// Resource Panels
//------------------------------------------------------------------------------

export const resourcePanels = [
  { id: Route.ResourcesCharacter, items: characterPanelIds },
  { id: Route.ResourcesBestiary, items: bestiaryPanelIds },
  { id: Route.ResourcesEquipment, items: equipmentPanelIds },
  { id: Route.ResourcesMarket, items: marketPanelIds },
  { id: Route.ResourcesWorld, items: worldPanelIds },
  { id: Route.ResourcesCampaign, items: campaignPanelIds },
  { id: Route.ResourcesChronology, items: chronologyPanelIds },
  { id: Route.ResourcesRules, items: rulesPanelIds },
] as const;
