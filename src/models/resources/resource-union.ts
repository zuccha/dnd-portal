import z from "zod";
import { actionOptionSchema } from "./action-options/action-option";
import { localizedActionOptionSchema } from "./action-options/localized-action-option";
import { actionSchema } from "./actions/action";
import { localizedActionSchema } from "./actions/localized-action";
import { attitudeSchema } from "./attitudes/attitude";
import { localizedAttitudeSchema } from "./attitudes/localized-attitude";
import { backgroundSchema } from "./backgrounds/background";
import { localizedBackgroundSchema } from "./backgrounds/localized-background";
import { calendarSchema } from "./calendars/calendar";
import { localizedCalendarSchema } from "./calendars/localized-calendar";
import { campaignSessionSchema } from "./campaign-sessions/campaign-session";
import { localizedCampaignSessionSchema } from "./campaign-sessions/localized-campaign-session";
import { characterClassSchema } from "./character-classes/character-class";
import { localizedCharacterClassSchema } from "./character-classes/localized-character-class";
import { characterOptionTypeSchema } from "./character-option-types/character-option-type";
import { localizedCharacterOptionTypeSchema } from "./character-option-types/localized-character-option-type";
import { characterOptionSchema } from "./character-options/character-option";
import { localizedCharacterOptionSchema } from "./character-options/localized-character-option";
import { characterSubclassSchema } from "./character-subclasses/character-subclass";
import { localizedCharacterSubclassSchema } from "./character-subclasses/localized-character-subclass";
import { chronicleEntrySchema } from "./chronicle-entries/chronicle-entry";
import { localizedChronicleEntrySchema } from "./chronicle-entries/localized-chronicle-entry";
import { creatureConditionSchema } from "./creature-conditions/creature-condition";
import { localizedCreatureConditionSchema } from "./creature-conditions/localized-creature-condition";
import { creatureFamilySchema } from "./creature-families/creature-family";
import { localizedCreatureFamilySchema } from "./creature-families/localized-creature-family";
import { creatureTagSchema } from "./creature-tags/creature-tag";
import { localizedCreatureTagSchema } from "./creature-tags/localized-creature-tag";
import { creatureSchema } from "./creatures/creature";
import { localizedCreatureSchema } from "./creatures/localized-creature";
import { damageTypeSchema } from "./damage-types/damage-type";
import { localizedDamageTypeSchema } from "./damage-types/localized-damage-type";
import { deitySchema } from "./deities/deity";
import { localizedDeitySchema } from "./deities/localized-deity";
import { deityDomainSchema } from "./deity-domains/deity-domain";
import { localizedDeityDomainSchema } from "./deity-domains/localized-deity-domain";
import { equipmentUnionSchema, localizedEquipmentUnionSchema } from "./equipment/equipment-union";
import { eraSchema } from "./eras/era";
import { localizedEraSchema } from "./eras/localized-era";
import { factionSchema } from "./factions/faction";
import { localizedFactionSchema } from "./factions/localized-faction";
import { featSchema } from "./feats/feat";
import { localizedFeatSchema } from "./feats/localized-feat";
import { featureSchema } from "./features/feature";
import { localizedFeatureSchema } from "./features/localized-feature";
import { hazardSchema } from "./hazards/hazard";
import { localizedHazardSchema } from "./hazards/localized-hazard";
import { languageSchema } from "./languages/language";
import { localizedLanguageSchema } from "./languages/localized-language";
import { localizedModifierUnionSchema, modifierUnionSchema } from "./modifiers/modifier-union";
import { localizedMountSchema } from "./mounts/localized-mount";
import { mountSchema } from "./mounts/mount";
import { localizedNpcSchema } from "./npcs/localized-npc";
import { npcSchema } from "./npcs/npc";
import { localizedPcSchema } from "./pcs/localized-pc";
import { pcSchema } from "./pcs/pc";
import { localizedPlaceSchema } from "./places/localized-place";
import { placeSchema } from "./places/place";
import { localizedPlaneSchema } from "./planes/localized-plane";
import { planeSchema } from "./planes/plane";
import { localizedRelicSchema } from "./relics/localized-relic";
import { relicSchema } from "./relics/relic";
import { localizedServiceSchema } from "./services/localized-service";
import { serviceSchema } from "./services/service";
import { localizedSpeciesSchema } from "./species/localized-species";
import { speciesSchema } from "./species/species";
import { localizedSpellSchema } from "./spells/localized-spell";
import { spellSchema } from "./spells/spell";
import { localizedVehicleSchema } from "./vehicles/localized-vehicle";
import { vehicleSchema } from "./vehicles/vehicle";
import { localizedWeaponMasterySchema } from "./weapon-masteries/localized-weapon-mastery";
import { weaponMasterySchema } from "./weapon-masteries/weapon-mastery";

//------------------------------------------------------------------------------
// Resource Union
//------------------------------------------------------------------------------

export const resourceUnionSchema = z.discriminatedUnion("kind", [
  actionSchema,
  actionOptionSchema,
  attitudeSchema,
  backgroundSchema,
  calendarSchema,
  campaignSessionSchema,
  chronicleEntrySchema,
  characterClassSchema,
  characterOptionSchema,
  characterOptionTypeSchema,
  characterSubclassSchema,
  creatureTagSchema,
  creatureSchema,
  creatureConditionSchema,
  creatureFamilySchema,
  damageTypeSchema,
  deitySchema,
  deityDomainSchema,
  equipmentUnionSchema,
  eraSchema,
  factionSchema,
  featSchema,
  featureSchema,
  hazardSchema,
  languageSchema,
  mountSchema,
  npcSchema,
  pcSchema,
  modifierUnionSchema,
  placeSchema,
  planeSchema,
  relicSchema,
  serviceSchema,
  speciesSchema,
  spellSchema,
  vehicleSchema,
  weaponMasterySchema,
]);

//------------------------------------------------------------------------------
// Resource Union
//------------------------------------------------------------------------------

export type ResourceUnion = z.infer<typeof resourceUnionSchema>;

//------------------------------------------------------------------------------
// Localized Resource Union
//------------------------------------------------------------------------------

export const localizedResourceUnionSchema = z.discriminatedUnion("kind", [
  localizedActionSchema,
  localizedActionOptionSchema,
  localizedAttitudeSchema,
  localizedBackgroundSchema,
  localizedCalendarSchema,
  localizedCampaignSessionSchema,
  localizedCharacterClassSchema,
  localizedCharacterSubclassSchema,
  localizedCharacterOptionSchema,
  localizedCharacterOptionTypeSchema,
  localizedChronicleEntrySchema,
  localizedCreatureTagSchema,
  localizedCreatureSchema,
  localizedCreatureConditionSchema,
  localizedCreatureFamilySchema,
  localizedDeitySchema,
  localizedDeityDomainSchema,
  localizedDamageTypeSchema,
  localizedEquipmentUnionSchema,
  localizedEraSchema,
  localizedFactionSchema,
  localizedFeatSchema,
  localizedFeatureSchema,
  localizedHazardSchema,
  localizedLanguageSchema,
  localizedMountSchema,
  localizedNpcSchema,
  localizedPcSchema,
  localizedModifierUnionSchema,
  localizedPlaceSchema,
  localizedPlaneSchema,
  localizedRelicSchema,
  localizedServiceSchema,
  localizedSpeciesSchema,
  localizedSpellSchema,
  localizedVehicleSchema,
  localizedWeaponMasterySchema,
]);

//------------------------------------------------------------------------------
// Localized Resource Union
//------------------------------------------------------------------------------

export type LocalizedResourceUnion = z.infer<typeof localizedResourceUnionSchema>;
