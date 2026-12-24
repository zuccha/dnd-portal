import type { LocalizedResource } from "~/models/resources/localized-resource";
import type { Resource } from "~/models/resources/resource";
import type { LocalizedResourceUnion } from "~/models/resources/resource-union";
import { ActionOptionCard } from "../../../../resource-modules/action-options/panel/action-option-card.tsx";
import { ActionCard } from "../../../../resource-modules/actions/panel/action-card.tsx";
import { AttitudeCard } from "../../../../resource-modules/attitudes/panel/attitude-card.tsx";
import { BackgroundCard } from "../../../../resource-modules/backgrounds/panel/background-card.tsx";
import { CalendarCard } from "../../../../resource-modules/calendars/panel/calendar-card.tsx";
import { CampaignSessionCard } from "../../../../resource-modules/campaign-sessions/panel/campaign-session-card.tsx";
import { CharacterClassCard } from "../../../../resource-modules/character-classes/panel/character-class-card.tsx";
import { CharacterOptionTypeCard } from "../../../../resource-modules/character-option-types/panel/character-option-type-card.tsx";
import { CharacterOptionCard } from "../../../../resource-modules/character-options/panel/character-option-card.tsx";
import { CharacterSubclassCard } from "../../../../resource-modules/character-subclasses/panel/character-subclass-card.tsx";
import { ChronicleEntryCard } from "../../../../resource-modules/chronicle-entries/panel/chronicle-entry-card.tsx";
import { CreatureConditionCard } from "../../../../resource-modules/creature-conditions/panel/creature-condition-card.tsx";
import { CreatureFamilyCard } from "../../../../resource-modules/creature-families/panel/creature-family-card.tsx";
import { CreatureTagCard } from "../../../../resource-modules/creature-tags/panel/creature-tag-card.tsx";
import { CreatureCard } from "../../../../resource-modules/creatures/panel/creature-card.tsx";
import { DamageTypeCard } from "../../../../resource-modules/damage-types/panel/damage-type-card.tsx";
import { DeityCard } from "../../../../resource-modules/deities/panel/deity-card.tsx";
import { DeityDomainCard } from "../../../../resource-modules/deity-domains/panel/deity-domain-card.tsx";
import { ArmorCard } from "../../../../resource-modules/equipment/armors/panel/armor-card.tsx";
import { ItemCard } from "../../../../resource-modules/equipment/items/panel/item-card.tsx";
import { ToolCard } from "../../../../resource-modules/equipment/tools/panel/tool-card.tsx";
import { WeaponCard } from "../../../../resource-modules/equipment/weapons/panel/weapon-card.tsx";
import { EraCard } from "../../../../resource-modules/eras/panel/era-card.tsx";
import { FactionCard } from "../../../../resource-modules/factions/panel/faction-card.tsx";
import { FeatCard } from "../../../../resource-modules/feats/panel/feat-card.tsx";
import { FeatureCard } from "../../../../resource-modules/features/panel/feature-card.tsx";
import { HazardCard } from "../../../../resource-modules/hazards/panel/hazard-card.tsx";
import { LanguageCard } from "../../../../resource-modules/languages/panel/language-card.tsx";
import { ArmorModifierCard } from "../../../../resource-modules/modifiers/equipment/armors/panel/armor-modifier-card.tsx";
import { ItemModifierCard } from "../../../../resource-modules/modifiers/equipment/items/panel/item-modifier-card.tsx";
import { ToolModifierCard } from "../../../../resource-modules/modifiers/equipment/tools/panel/tool-modifier-card.tsx";
import { WeaponModifierCard } from "../../../../resource-modules/modifiers/equipment/weapons/panel/weapon-modifier-card.tsx";
import { MountCard } from "../../../../resource-modules/mounts/panel/mount-card.tsx";
import { NpcCard } from "../../../../resource-modules/npcs/panel/npc-card.tsx";
import { PcCard } from "../../../../resource-modules/pcs/panel/pc-card.tsx";
import { PlaceCard } from "../../../../resource-modules/places/panel/place-card.tsx";
import { PlaneCard } from "../../../../resource-modules/planes/panel/plane-card.tsx";
import { RelicCard } from "../../../../resource-modules/relics/panel/relic-card.tsx";
import { ServiceCard } from "../../../../resource-modules/services/panel/service-card.tsx";
import { SpeciesCard } from "../../../../resource-modules/species/panel/species-card.tsx";
import { SpellCard } from "../../../../resource-modules/spells/panel/spell-card.tsx";
import { VehicleCard } from "../../../../resource-modules/vehicles/panel/vehicle-card.tsx";
import { WeaponMasteryCard } from "../../../../resource-modules/weapon-masteries/panel/weapon-mastery-card.tsx";
import type { ResourcePokerCardProps } from "../../../../resource-modules/resource-poker-card.tsx";
import type { ComponentType } from "react";

//------------------------------------------------------------------------------
// Print Deck Resource Kind
//------------------------------------------------------------------------------

export type PrintDeckResourceKind = LocalizedResourceUnion["kind"];

//------------------------------------------------------------------------------
// Print Deck Localized Resource
//------------------------------------------------------------------------------

export type PrintDeckLocalizedResource<K extends PrintDeckResourceKind> = Extract<
  LocalizedResourceUnion,
  { kind: K }
>;

//------------------------------------------------------------------------------
// Print Deck Card Component
//------------------------------------------------------------------------------

export type PrintDeckCardProps<K extends PrintDeckResourceKind> = Omit<
  ResourcePokerCardProps<Resource, LocalizedResource<Resource>>,
  "afterDetails" | "beforeDetails" | "firstPageInfo" | "localizedResource"
> & {
  localizedResource: PrintDeckLocalizedResource<K>;
};

//------------------------------------------------------------------------------
// Print Deck Card Component
//------------------------------------------------------------------------------

export type PrintDeckCardComponent<K extends PrintDeckResourceKind> = ComponentType<
  PrintDeckCardProps<K>
> & {
  h: number;
  w: number;
};

//------------------------------------------------------------------------------
// Print Deck Registry
//------------------------------------------------------------------------------

export type PrintDeckRegistry = {
  [K in PrintDeckResourceKind]: PrintDeckCardComponent<K>;
};

//------------------------------------------------------------------------------
// Print Deck Registry
//------------------------------------------------------------------------------

export const printDeckRegistry = {
  action: ActionCard,
  action_option: ActionOptionCard,
  armor: ArmorCard,
  armor_modifier: ArmorModifierCard,
  attitude: AttitudeCard,
  background: BackgroundCard,
  calendar: CalendarCard,
  campaign_session: CampaignSessionCard,
  character_class: CharacterClassCard,
  character_option: CharacterOptionCard,
  character_option_type: CharacterOptionTypeCard,
  character_subclass: CharacterSubclassCard,
  chronicle_entry: ChronicleEntryCard,
  creature: CreatureCard,
  creature_condition: CreatureConditionCard,
  creature_family: CreatureFamilyCard,
  creature_tag: CreatureTagCard,
  deity: DeityCard,
  deity_domain: DeityDomainCard,
  damage_type: DamageTypeCard,
  era: EraCard,
  faction: FactionCard,
  feat: FeatCard,
  feature: FeatureCard,
  hazard: HazardCard,
  item: ItemCard,
  item_modifier: ItemModifierCard,
  language: LanguageCard,
  mount: MountCard,
  npc: NpcCard,
  pc: PcCard,
  place: PlaceCard,
  plane: PlaneCard,
  relic: RelicCard,
  service: ServiceCard,
  species: SpeciesCard,
  spell: SpellCard,
  tool: ToolCard,
  tool_modifier: ToolModifierCard,
  vehicle: VehicleCard,
  weapon: WeaponCard,
  weapon_mastery: WeaponMasteryCard,
  weapon_modifier: WeaponModifierCard,
} satisfies PrintDeckRegistry;

//------------------------------------------------------------------------------
// Get Print Deck Card
//------------------------------------------------------------------------------

export function getPrintDeckCard<K extends PrintDeckResourceKind>(
  kind: K,
): PrintDeckCardComponent<K> {
  return printDeckRegistry[kind] as PrintDeckCardComponent<K>;
}
