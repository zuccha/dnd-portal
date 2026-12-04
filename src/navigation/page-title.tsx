import { useEffect } from "react";
import { useLocation } from "react-router";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { Route } from "./routes";

//------------------------------------------------------------------------------
// Page Title
//------------------------------------------------------------------------------

export default function PageTitle({ title }: { title?: string }) {
  const { t } = useI18nLangContext(i18nContext);
  const { pathname } = useLocation();

  useEffect(() => {
    if (!title && isDynamicTitlePath(pathname)) return;

    const pageTitle = title ?? t(pathname);
    document.title = pathname === Route._ ? "ZorboDnD" : `${pageTitle} - ZorboDnD`;
  }, [pathname, t, title]);

  return null;
}

//------------------------------------------------------------------------------
// Dynamic Title Paths
//------------------------------------------------------------------------------

function isDynamicTitlePath(pathname: string): boolean {
  return (
    /^\/decks\/[^/]+\/?$/.test(pathname) ||
    /^\/sources\/[^/]+\/?$/.test(pathname) ||
    /^\/resources\/[^/]+\/[^/]+\/?$/.test(pathname)
  );
}

//------------------------------------------------------------------------------
// I18n Context
//------------------------------------------------------------------------------

const i18nContext = {
  [Route.About]: {
    en: "About",
    it: "Informazioni",
  },
  [Route._]: {
    en: "Home",
    it: "Home",
  },
  [Route.Guide]: {
    en: "Guide",
    it: "Guida",
  },
  [Route.PrintDeck]: {
    en: "Print",
    it: "Stampa",
  },
  [Route.ResourceDecks]: {
    en: "Decks",
    it: "Mazzi",
  },
  [Route.Sources]: {
    en: "Sources",
    it: "Fonti",
  },
  [Route.SignIn]: {
    en: "Sign in",
    it: "Accedi",
  },
  [Route.SignUp]: {
    en: "Sign up",
    it: "Registrati",
  },
  [Route.ResourcesBestiaryMonsters]: {
    en: "Creatures",
    it: "Creature",
  },
  [Route.ResourcesBestiaryTags]: {
    en: "Groups",
    it: "Gruppi",
  },
  [Route.ResourcesBlocksFeatures]: {
    en: "Features",
    it: "Privilegi",
  },
  [Route.ResourcesCampaignPcs]: {
    en: "Player Characters",
    it: "PG",
  },
  [Route.ResourcesCampaignSessions]: {
    en: "Sessions",
    it: "Sessioni",
  },
  [Route.ResourcesCharacterBackgrounds]: {
    en: "Backgrounds",
    it: "Background",
  },
  [Route.ResourcesCharacterClasses]: {
    en: "Classes",
    it: "Classi",
  },
  [Route.ResourcesCharacterFeats]: {
    en: "Feats",
    it: "Talenti",
  },
  [Route.ResourcesCharacterOptions]: {
    en: "Options",
    it: "Opzioni",
  },
  [Route.ResourcesCharacterOptionTypes]: {
    en: "Option Types",
    it: "Tipi di Opzione",
  },
  [Route.ResourcesCharacterSpecies]: {
    en: "Species",
    it: "Specie",
  },
  [Route.ResourcesCharacterSpells]: {
    en: "Spells",
    it: "Incantesimi",
  },
  [Route.ResourcesCharacterSubclasses]: {
    en: "Subclasses",
    it: "Sottoclassi",
  },
  [Route.ResourcesChronologyCalendars]: {
    en: "Calendars",
    it: "Calendari",
  },
  [Route.ResourcesChronologyEntries]: {
    en: "Events",
    it: "Eventi",
  },
  [Route.ResourcesChronologyEras]: {
    en: "Eras",
    it: "Epoche",
  },
  [Route.ResourcesEquipmentArmorModifiers]: {
    en: "Armor Variants",
    it: "Varianti armature",
  },
  [Route.ResourcesEquipmentArmors]: {
    en: "Armors",
    it: "Armature",
  },
  [Route.ResourcesEquipmentItemModifiers]: {
    en: "Item Variants",
    it: "Varianti attrezzatura",
  },
  [Route.ResourcesEquipmentItems]: {
    en: "Items",
    it: "Oggetti",
  },
  [Route.ResourcesEquipmentToolModifiers]: {
    en: "Tool Variants",
    it: "Varianti strumenti",
  },
  [Route.ResourcesEquipmentTools]: {
    en: "Tools",
    it: "Strumenti",
  },
  [Route.ResourcesEquipmentWeaponMasteries]: {
    en: "Weapon Masteries",
    it: "Padronanze d'Arma",
  },
  [Route.ResourcesEquipmentWeaponModifiers]: {
    en: "Weapon Variants",
    it: "Varianti armi",
  },
  [Route.ResourcesEquipmentWeapons]: {
    en: "Weapons",
    it: "Armi",
  },
  [Route.ResourcesMarketServices]: {
    en: "Services",
    it: "Servizi",
  },
  [Route.ResourcesMarketVehicles]: {
    en: "Vehicles",
    it: "Veicoli",
  },
  [Route.ResourcesRulesActionOptions]: {
    en: "Action Options",
    it: "Opzioni d'Azione",
  },
  [Route.ResourcesRulesActions]: {
    en: "Actions",
    it: "Azioni",
  },
  [Route.ResourcesRulesAttitudes]: {
    en: "Attitudes",
    it: "Atteggiamenti",
  },
  [Route.ResourcesRulesConditions]: {
    en: "Conditions",
    it: "Condizioni",
  },
  [Route.ResourcesRulesHazards]: {
    en: "Hazards",
    it: "Pericoli",
  },
  [Route.ResourcesWorldDeities]: {
    en: "Deities",
    it: "Divinità",
  },
  [Route.ResourcesWorldDeityDomains]: {
    en: "Domains",
    it: "Domini",
  },
  [Route.ResourcesWorldFactions]: {
    en: "Factions",
    it: "Fazioni",
  },
  [Route.ResourcesWorldLanguages]: {
    en: "Languages",
    it: "Lingue",
  },
  [Route.ResourcesWorldNpcs]: {
    en: "NPCs",
    it: "PNG",
  },
  [Route.ResourcesWorldPlaces]: {
    en: "Places",
    it: "Luoghi",
  },
  [Route.ResourcesWorldPlanes]: {
    en: "Planes",
    it: "Piani",
  },
  [Route.ResourcesWorldRelics]: {
    en: "Relics",
    it: "Reliquie",
  },
};
