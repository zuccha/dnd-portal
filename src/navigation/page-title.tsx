import { useEffect } from "react";
import { useLocation } from "react-router";
import { resourcePanelTranslations } from "~/app/body/screens/source-screen/panels/panel-translations";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { I18nString } from "~/i18n/i18n-string";
import { Route, type RouteByKind } from "./routes";

//------------------------------------------------------------------------------
// Page Title
//------------------------------------------------------------------------------

export default function PageTitle({ title }: { title?: string }) {
  const { t } = useI18nLangContext(i18nContext);
  const { pathname } = useLocation();

  useEffect(() => {
    const path = pathname.replace(/\/+$/, "") || Route._;
    if (!title && isDynamicTitlePath(path)) return;

    const pageTitle = title ?? t(path);
    document.title = path === Route._ ? "ZorboDnD" : `${pageTitle} - ZorboDnD`;
  }, [pathname, t, title]);

  return null;
}

//------------------------------------------------------------------------------
// Dynamic Title Paths
//------------------------------------------------------------------------------

function isDynamicTitlePath(pathname: string): boolean {
  return (
    /^\/(?:decks|character-sheets)\/[^/]+\/?$/.test(pathname) ||
    /^\/sources\/[^/]+\/?$/.test(pathname) ||
    /^\/resources\/[^/]+\/[^/]+\/?$/.test(pathname)
  );
}

//------------------------------------------------------------------------------
// Resource Panel Path
//------------------------------------------------------------------------------

type ResourcePanelPath = (typeof RouteByKind)[keyof typeof RouteByKind];

//------------------------------------------------------------------------------
// I18n Context
//------------------------------------------------------------------------------

const i18nContext = {
  ...resourcePanelTranslations,
  [Route._]: {
    en: "Home",
    it: "Home",
  },
  [Route.About]: {
    en: "About",
    it: "Informazioni",
  },
  [Route.CharacterSheets]: {
    en: "Character Sheets",
    it: "Schede Personaggio",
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
  [Route.ResourcesCharacterOptionTypes]: {
    en: "Option Types",
    it: "Tipi di Opzione",
  },
  [Route.ResourcesEquipmentArmorModifiers]: {
    en: "Armor Variants",
    it: "Varianti armature",
  },
  [Route.ResourcesEquipmentItemModifiers]: {
    en: "Item Variants",
    it: "Varianti attrezzatura",
  },
  [Route.ResourcesEquipmentToolModifiers]: {
    en: "Tool Variants",
    it: "Varianti strumenti",
  },
  [Route.ResourcesEquipmentWeaponMasteries]: {
    en: "Weapon Masteries",
    it: "Padronanze d'Arma",
  },
  [Route.ResourcesEquipmentWeaponModifiers]: {
    en: "Weapon Variants",
    it: "Varianti armi",
  },
  [Route.ResourcesRulesActionOptions]: {
    en: "Action Options",
    it: "Opzioni d'Azione",
  },
  [Route.SignIn]: {
    en: "Sign in",
    it: "Accedi",
  },
  [Route.SignUp]: {
    en: "Sign up",
    it: "Registrati",
  },
  [Route.Sources]: {
    en: "Sources",
    it: "Fonti",
  },
} satisfies Record<ResourcePanelPath, I18nString> & Record<string, I18nString>;
