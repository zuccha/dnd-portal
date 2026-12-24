import type { ResourceKind } from "~/models/types/resource-kind";
import { Route } from "~/navigation/routes";
import { resourcePanels } from "../panels/panels";

//------------------------------------------------------------------------------
// Resource Kind Search Option
//------------------------------------------------------------------------------

export type ResourceKindSearchOption = {
  kind: ResourceKind;
  route: string;
  searchNames: Record<string, string>;
};

//------------------------------------------------------------------------------
// Resource Kind Search Options
//------------------------------------------------------------------------------

export const resourceKindSearchOptions: ResourceKindSearchOption[] = [
  {
    kind: "action",
    route: Route.ResourcesRulesActions,
    searchNames: {
      en: "action actions",
      it: "azione azioni",
    },
  },
  {
    kind: "attitude",
    route: Route.ResourcesRulesAttitudes,
    searchNames: {
      en: "attitude attitudes",
      it: "atteggiamento atteggiamenti",
    },
  },
  {
    kind: "action_option",
    route: Route.ResourcesRulesActionOptions,
    searchNames: {
      en: "action option action options",
      it: "opzione d'azione opzioni d'azione",
    },
  },
  {
    kind: "armor",
    route: Route.ResourcesEquipmentArmors,
    searchNames: {
      en: "armor armors",
      it: "armatura armature",
    },
  },
  {
    kind: "creature_condition",
    route: Route.ResourcesRulesConditions,
    searchNames: {
      en: "condition conditions",
      it: "condizione condizioni",
    },
  },
  {
    kind: "damage_type",
    route: Route.ResourcesRulesDamageTypes,
    searchNames: {
      en: "damage type damage types",
      it: "tipo di danno tipi di danno",
    },
  },
  {
    kind: "hazard",
    route: Route.ResourcesRulesHazards,
    searchNames: {
      en: "hazard hazards",
      it: "pericolo pericoli",
    },
  },
  {
    kind: "weapon_mastery",
    route: Route.ResourcesEquipmentWeaponMasteries,
    searchNames: {
      en: "weapon mastery masteries",
      it: "padronanza padronanze d'arma d'armi arma armi",
    },
  },
  {
    kind: "armor_modifier",
    route: Route.ResourcesEquipmentArmorModifiers,
    searchNames: {
      en: "armor modifier modifiers variant variants",
      it: "modificatore modificatori armatura variante varianti",
    },
  },
  {
    kind: "background",
    route: Route.ResourcesCharacterBackgrounds,
    searchNames: {
      en: "background backgrounds",
      it: "background",
    },
  },
  {
    kind: "calendar",
    route: Route.ResourcesChronologyCalendars,
    searchNames: {
      en: "calendar calendars",
      it: "calendario calendari",
    },
  },
  {
    kind: "campaign_session",
    route: Route.ResourcesCampaignSessions,
    searchNames: {
      en: "campaign session campaign sessions session sessions",
      it: "sessione sessioni sessione di campagna sessioni di campagna",
    },
  },
  {
    kind: "character_class",
    route: Route.ResourcesCharacterClasses,
    searchNames: {
      en: "class classes",
      it: "classe classi",
    },
  },
  {
    kind: "character_option",
    route: Route.ResourcesCharacterOptions,
    searchNames: {
      en: "character option options eldritch invocation invocations maneuver maneuvers metamagic",
      it: "opzione opzioni del personaggio supplica suppliche occulta occulte manovra manovre metamagia",
    },
  },
  {
    kind: "character_option_type",
    route: Route.ResourcesCharacterOptionTypes,
    searchNames: {
      en: "character option type types",
      it: "tipo tipi di opzione opzioni",
    },
  },
  {
    kind: "character_subclass",
    route: Route.ResourcesCharacterSubclasses,
    searchNames: {
      en: "subclass subclasses",
      it: "sottoclasse sottoclassi",
    },
  },
  {
    kind: "chronicle_entry",
    route: Route.ResourcesChronologyEntries,
    searchNames: {
      en: "chronicle entry chronicle entries entry entries",
      it: "voce della cronologia voci della cronologia cronologia",
    },
  },
  {
    kind: "creature",
    route: Route.ResourcesBestiaryMonsters,
    searchNames: {
      en: "creature creatures",
      it: "creatura creature",
    },
  },
  {
    kind: "creature_family",
    route: Route.ResourcesBestiaryFamilies,
    searchNames: {
      en: "family families creature creatures",
      it: "famiglia famiglie creatura creature",
    },
  },
  {
    kind: "creature_tag",
    route: Route.ResourcesBestiaryTags,
    searchNames: {
      en: "group groups tag tags creature creatures",
      it: "gruppo gruppi tag creatura creature",
    },
  },
  {
    kind: "deity",
    route: Route.ResourcesWorldDeities,
    searchNames: {
      en: "deity deities god gods goddess goddesses",
      it: "divinità dio dei dea dee",
    },
  },
  {
    kind: "deity_domain",
    route: Route.ResourcesWorldDeityDomains,
    searchNames: {
      en: "domain domains deity domain divine domain",
      it: "dominio domini dominio divino domini divini",
    },
  },
  {
    kind: "era",
    route: Route.ResourcesChronologyEras,
    searchNames: {
      en: "era eras epoch epochs",
      it: "epoca epoche era ere",
    },
  },
  {
    kind: "faction",
    route: Route.ResourcesWorldFactions,
    searchNames: {
      en: "faction factions",
      it: "fazione fazioni",
    },
  },
  {
    kind: "feat",
    route: Route.ResourcesCharacterFeats,
    searchNames: {
      en: "feat feats",
      it: "talento talenti",
    },
  },
  {
    kind: "feature",
    route: Route.ResourcesBlocksFeatures,
    searchNames: {
      en: "feature features",
      it: "privilegio privilegi",
    },
  },
  {
    kind: "item",
    route: Route.ResourcesEquipmentItems,
    searchNames: {
      en: "item items equipment",
      it: "oggetto oggetti equipaggiamento",
    },
  },
  {
    kind: "item_modifier",
    route: Route.ResourcesEquipmentItemModifiers,
    searchNames: {
      en: "item modifier modifiers variant variants",
      it: "modificatore modificatori oggetto oggetti variante varianti",
    },
  },
  {
    kind: "language",
    route: Route.ResourcesWorldLanguages,
    searchNames: {
      en: "language languages",
      it: "lingua lingue linguaggio linguaggi",
    },
  },
  {
    kind: "npc",
    route: Route.ResourcesWorldNpcs,
    searchNames: {
      en: "npc npcs non-player character non-player characters",
      it: "png personaggio non giocante personaggi non giocanti",
    },
  },
  {
    kind: "place",
    route: Route.ResourcesWorldPlaces,
    searchNames: {
      en: "place places location locations",
      it: "luogo luoghi località posto posti",
    },
  },
  {
    kind: "plane",
    route: Route.ResourcesWorldPlanes,
    searchNames: {
      en: "plane planes",
      it: "piano piani",
    },
  },
  {
    kind: "pc",
    route: Route.ResourcesCampaignPcs,
    searchNames: {
      en: "player character player characters pc pcs",
      it: "personaggio giocante personaggi giocanti pg",
    },
  },
  {
    kind: "relic",
    route: Route.ResourcesWorldRelics,
    searchNames: {
      en: "relic relics",
      it: "reliquia reliquie",
    },
  },
  {
    kind: "service",
    route: Route.ResourcesMarketServices,
    searchNames: {
      en: "service services",
      it: "servizio servizi",
    },
  },
  {
    kind: "species",
    route: Route.ResourcesCharacterSpecies,
    searchNames: {
      en: "species",
      it: "specie",
    },
  },
  {
    kind: "spell",
    route: Route.ResourcesCharacterSpells,
    searchNames: {
      en: "spell spells",
      it: "incantesimo incantesimi",
    },
  },
  {
    kind: "tool",
    route: Route.ResourcesEquipmentTools,
    searchNames: {
      en: "tool tools",
      it: "strumento strumenti",
    },
  },
  {
    kind: "tool_modifier",
    route: Route.ResourcesEquipmentToolModifiers,
    searchNames: {
      en: "tool modifier modifiers variant variants",
      it: "modificatore modificatori strumento strumenti variante varianti",
    },
  },
  {
    kind: "mount",
    route: Route.ResourcesMarketMounts,
    searchNames: {
      en: "mount mounts",
      it: "cavalcatura cavalcature",
    },
  },
  {
    kind: "vehicle",
    route: Route.ResourcesMarketVehicles,
    searchNames: {
      en: "vehicle vehicles",
      it: "veicolo veicoli",
    },
  },
  {
    kind: "weapon",
    route: Route.ResourcesEquipmentWeapons,
    searchNames: {
      en: "weapon weapons",
      it: "arma armi",
    },
  },
  {
    kind: "weapon_modifier",
    route: Route.ResourcesEquipmentWeaponModifiers,
    searchNames: {
      en: "weapon modifier modifiers variant variants",
      it: "modificatore modificatori arma armi variante varianti",
    },
  },
];

//------------------------------------------------------------------------------
// Resource Kind Category By Route
//------------------------------------------------------------------------------

export const resourceKindCategoryByRoute = Object.fromEntries(
  resourcePanels.flatMap(({ id, items }) => items.map(({ route }) => [route, id])),
) as Record<string, string>;
