import { z } from "zod";
import { createTypeTranslationHooks } from "./_base";

//------------------------------------------------------------------------------
// Resource Kind
//------------------------------------------------------------------------------

export const resourceKindSchema = z.enum([
  "armor",
  "armor_modifier",
  "background",
  "calendar",
  "campaign_session",
  "character_class",
  "character_option",
  "character_option_type",
  "character_subclass",
  "chronicle_entry",
  "creature",
  "creature_family",
  "creature_habitat",
  "creature_tag",
  "creature_treasure",
  "deity",
  "faction",
  "feat",
  "feature",
  "item",
  "item_modifier",
  "language",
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
    armor: { en: "Armor", it: "Armatura" },
    armor_modifier: { en: "Armor Modifier", it: "Modificatore Armatura" },
    background: { en: "Background", it: "Background" },
    calendar: { en: "Calendar", it: "Calendario" },
    campaign_session: { en: "Campaign Session", it: "Sessione di Campagna" },
    character_class: { en: "Class", it: "Classe" },
    character_option: { en: "Character Option", it: "Opzione del Personaggio" },
    character_option_type: { en: "Character Option Type", it: "Tipo di Opzione" },
    character_subclass: { en: "Subclass", it: "Sottoclasse" },
    chronicle_entry: { en: "Chronicle Entry", it: "Voce della Cronologia" },
    creature: { en: "Creature", it: "Creatura" },
    creature_family: { en: "Family", it: "Famiglia" },
    creature_habitat: { en: "Habitat", it: "Habitat" },
    creature_tag: { en: "Creature Tag", it: "Tag Creatura" },
    creature_treasure: { en: "Treasure", it: "Tesoro" },
    deity: { en: "Deity", it: "Divinità" },
    faction: { en: "Faction", it: "Fazione" },
    feat: { en: "Feat", it: "Talento" },
    feature: { en: "Feature", it: "Privilegio" },
    item: { en: "Item", it: "Oggetto" },
    item_modifier: { en: "Item Modifier", it: "Modificatore Oggetto" },
    language: { en: "Language", it: "Linguaggio" },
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
    weapon_modifier: { en: "Weapon Modifier", it: "Modificatore Arma" },
  });
