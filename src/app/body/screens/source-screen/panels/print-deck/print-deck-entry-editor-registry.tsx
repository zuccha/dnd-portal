import type { LocalizedResourceUnion } from "~/models/resources/resource-union";
import ActionOptionPrintDeckEntryEditor from "./editors/action-option-print-deck-entry-editor";
import ActionPrintDeckEntryEditor from "./editors/action-print-deck-entry-editor";
import ArmorModifierPrintDeckEntryEditor from "./editors/armor-modifier-print-deck-entry-editor";
import ArmorPrintDeckEntryEditor from "./editors/armor-print-deck-entry-editor";
import AttitudePrintDeckEntryEditor from "./editors/attitude-print-deck-entry-editor";
import BackgroundPrintDeckEntryEditor from "./editors/background-print-deck-entry-editor";
import CharacterClassPrintDeckEntryEditor from "./editors/character-class-print-deck-entry-editor";
import CharacterOptionPrintDeckEntryEditor from "./editors/character-option-print-deck-entry-editor";
import CharacterOptionTypePrintDeckEntryEditor from "./editors/character-option-type-print-deck-entry-editor";
import CharacterSubclassPrintDeckEntryEditor from "./editors/character-subclass-print-deck-entry-editor";
import CreatureConditionPrintDeckEntryEditor from "./editors/creature-condition-print-deck-entry-editor";
import CreatureFamilyPrintDeckEntryEditor from "./editors/creature-family-print-deck-entry-editor";
import CreaturePrintDeckEntryEditor from "./editors/creature-print-deck-entry-editor";
import CreatureTagPrintDeckEntryEditor from "./editors/creature-tag-print-deck-entry-editor";
import DeityDomainPrintDeckEntryEditor from "./editors/deity-domain-print-deck-entry-editor";
import EraPrintDeckEntryEditor from "./editors/era-print-deck-entry-editor";
import FeatPrintDeckEntryEditor from "./editors/feat-print-deck-entry-editor";
import FeaturePrintDeckEntryEditor from "./editors/feature-print-deck-entry-editor";
import HazardPrintDeckEntryEditor from "./editors/hazard-print-deck-entry-editor";
import ItemModifierPrintDeckEntryEditor from "./editors/item-modifier-print-deck-entry-editor";
import ItemPrintDeckEntryEditor from "./editors/item-print-deck-entry-editor";
import LanguagePrintDeckEntryEditor from "./editors/language-print-deck-entry-editor";
import MountPrintDeckEntryEditor from "./editors/mount-print-deck-entry-editor";
import PlanePrintDeckEntryEditor from "./editors/plane-print-deck-entry-editor";
import ServicePrintDeckEntryEditor from "./editors/service-print-deck-entry-editor";
import SpeciesPrintDeckEntryEditor from "./editors/species-print-deck-entry-editor";
import SpellPrintDeckEntryEditor from "./editors/spell-print-deck-entry-editor";
import ToolModifierPrintDeckEntryEditor from "./editors/tool-modifier-print-deck-entry-editor";
import ToolPrintDeckEntryEditor from "./editors/tool-print-deck-entry-editor";
import VehiclePrintDeckEntryEditor from "./editors/vehicle-print-deck-entry-editor";
import WeaponMasteryPrintDeckEntryEditor from "./editors/weapon-mastery-print-deck-entry-editor";
import WeaponModifierPrintDeckEntryEditor from "./editors/weapon-modifier-print-deck-entry-editor";
import WeaponPrintDeckEntryEditor from "./editors/weapon-print-deck-entry-editor";
import type { PrintDeckEntryEditorProps } from "./print-deck-entry-editor-props";
import type { ComponentType } from "react";

//------------------------------------------------------------------------------
// Localized Resource By Kind
//------------------------------------------------------------------------------

type LocalizedResourceByKind<K extends LocalizedResourceUnion["kind"]> = Extract<
  LocalizedResourceUnion,
  { kind: K }
>;

//------------------------------------------------------------------------------
// Print Deck Entry Editor Registry
//------------------------------------------------------------------------------

type PrintDeckEntryEditorRegistry = Partial<{
  [K in LocalizedResourceUnion["kind"]]: ComponentType<
    PrintDeckEntryEditorProps<LocalizedResourceByKind<K>>
  >;
}>;

//------------------------------------------------------------------------------
// Print Deck Entry Editors
//------------------------------------------------------------------------------

export const printDeckEntryEditors: PrintDeckEntryEditorRegistry = {
  action: ActionPrintDeckEntryEditor,
  action_option: ActionOptionPrintDeckEntryEditor,
  armor: ArmorPrintDeckEntryEditor,
  armor_modifier: ArmorModifierPrintDeckEntryEditor,
  attitude: AttitudePrintDeckEntryEditor,
  background: BackgroundPrintDeckEntryEditor,
  character_class: CharacterClassPrintDeckEntryEditor,
  character_option: CharacterOptionPrintDeckEntryEditor,
  character_option_type: CharacterOptionTypePrintDeckEntryEditor,
  character_subclass: CharacterSubclassPrintDeckEntryEditor,
  creature_condition: CreatureConditionPrintDeckEntryEditor,
  creature: CreaturePrintDeckEntryEditor,
  creature_family: CreatureFamilyPrintDeckEntryEditor,
  creature_tag: CreatureTagPrintDeckEntryEditor,
  deity_domain: DeityDomainPrintDeckEntryEditor,
  era: EraPrintDeckEntryEditor,
  feat: FeatPrintDeckEntryEditor,
  feature: FeaturePrintDeckEntryEditor,
  hazard: HazardPrintDeckEntryEditor,
  item: ItemPrintDeckEntryEditor,
  item_modifier: ItemModifierPrintDeckEntryEditor,
  language: LanguagePrintDeckEntryEditor,
  mount: MountPrintDeckEntryEditor,
  plane: PlanePrintDeckEntryEditor,
  service: ServicePrintDeckEntryEditor,
  species: SpeciesPrintDeckEntryEditor,
  spell: SpellPrintDeckEntryEditor,
  tool: ToolPrintDeckEntryEditor,
  tool_modifier: ToolModifierPrintDeckEntryEditor,
  vehicle: VehiclePrintDeckEntryEditor,
  weapon: WeaponPrintDeckEntryEditor,
  weapon_mastery: WeaponMasteryPrintDeckEntryEditor,
  weapon_modifier: WeaponModifierPrintDeckEntryEditor,
};
