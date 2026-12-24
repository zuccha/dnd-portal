import { z } from "zod";
import { createTypeTranslationHooks } from "./_base";

//------------------------------------------------------------------------------
// Resource Kind
//------------------------------------------------------------------------------

export const resourceKindSchema = z.enum([
  "action",
  "action_option",
  "armor",
  "armor_modifier",
  "attitude",
  "background",
  "calendar",
  "campaign_session",
  "character_class",
  "character_option",
  "character_option_type",
  "character_subclass",
  "chronicle_entry",
  "creature",
  "creature_condition",
  "creature_family",
  "creature_tag",
  "damage_type",
  "deity",
  "deity_domain",
  "era",
  "faction",
  "feat",
  "feature",
  "hazard",
  "item",
  "item_modifier",
  "language",
  "mount",
  "npc",
  "pc",
  "place",
  "plane",
  "relic",
  "service",
  "species",
  "spell",
  "tool",
  "tool_modifier",
  "vehicle",
  "weapon",
  "weapon_mastery",
  "weapon_modifier",
]);

//------------------------------------------------------------------------------
// Resource Kinds
//------------------------------------------------------------------------------

export const resourceKinds = resourceKindSchema.options;

//------------------------------------------------------------------------------
// Resource Kind
//------------------------------------------------------------------------------

export type ResourceKind = z.infer<typeof resourceKindSchema>;

//------------------------------------------------------------------------------
// Resource Visibility Hooks
//------------------------------------------------------------------------------

export const { useOptions: useResourceKindOptions, useTranslate: useTranslateResourceKind } =
  createTypeTranslationHooks(resourceKinds, {
    action: { en: "Action", it: "Azione" },
    action_option: { en: "Action Option", it: "Opzione d'Azione" },
    armor: { en: "Armor", it: "Armatura" },
    armor_modifier: { en: "Armor Modifier", it: "Modificatore Armatura" },
    attitude: { en: "Attitude", it: "Atteggiamento" },
    background: { en: "Background", it: "Background" },
    calendar: { en: "Calendar", it: "Calendario" },
    campaign_session: { en: "Campaign Session", it: "Sessione di Campagna" },
    character_class: { en: "Class", it: "Classe" },
    character_option: { en: "Character Option", it: "Opzione del Personaggio" },
    character_option_type: { en: "Character Option Type", it: "Tipo di Opzione" },
    character_subclass: { en: "Subclass", it: "Sottoclasse" },
    chronicle_entry: { en: "Chronicle Entry", it: "Voce della Cronologia" },
    creature: { en: "Creature", it: "Creatura" },
    creature_condition: { en: "Condition", it: "Condizione" },
    creature_family: { en: "Family", it: "Famiglia" },
    creature_tag: { en: "Creature Tag", it: "Tag Creatura" },
    damage_type: { en: "Damage Type", it: "Tipo di Danno" },
    deity: { en: "Deity", it: "Divinità" },
    deity_domain: { en: "Domain", it: "Dominio" },
    era: { en: "Era", it: "Epoca" },
    faction: { en: "Faction", it: "Fazione" },
    feat: { en: "Feat", it: "Talento" },
    feature: { en: "Feature", it: "Privilegio" },
    hazard: { en: "Hazard", it: "Pericolo" },
    item: { en: "Item", it: "Oggetto" },
    item_modifier: { en: "Item Modifier", it: "Modificatore Oggetto" },
    language: { en: "Language", it: "Linguaggio" },
    mount: { en: "Mount", it: "Cavalcatura" },
    npc: { en: "NPC", it: "PNG" },
    pc: { en: "Player Character", it: "Personaggio Giocante" },
    place: { en: "Place", it: "Luogo" },
    plane: { en: "Plane", it: "Piano" },
    relic: { en: "Relic", it: "Reliquia" },
    service: { en: "Service", it: "Servizio" },
    species: { en: "Species", it: "Specie" },
    spell: { en: "Spell", it: "Incantesimo" },
    tool: { en: "Tool", it: "Strumento" },
    tool_modifier: { en: "Tool Modifier", it: "Modificatore Strumento" },
    vehicle: { en: "Vehicle", it: "Veicolo" },
    weapon: { en: "Weapon", it: "Arma" },
    weapon_mastery: { en: "Weapon Mastery", it: "Padronanza d'Armi" },
    weapon_modifier: { en: "Weapon Modifier", it: "Modificatore Arma" },
  });
