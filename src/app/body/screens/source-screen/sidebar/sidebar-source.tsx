import { Tabs, VStack } from "@chakra-ui/react";
import { useCallback, useEffect, useMemo } from "react";
import { useLocation, useNavigate } from "react-router";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { Route } from "~/navigation/routes";
import { resourcePanelTranslations } from "../panels/panel-translations";
import { resourcePanels } from "../panels/panels";
import { smallScreenMediaQuery } from "../responsive-sidebar-default";
import {
  resourceNavigationTabSchema,
  resourceNavigationTabStore,
} from "./resource-navigation-state";
import SidebarCharacterSheets from "./sidebar-character-sheets";
import SidebarResourceDecks from "./sidebar-resource-decks";
import SidebarSection from "./sidebar-section";
import { useSidebarSetCollapsed } from "./sidebar-state";

//------------------------------------------------------------------------------
// Sidebar Source
//------------------------------------------------------------------------------

export default function SidebarSource({ sourceId }: { sourceId?: string }) {
  const { t } = useI18nLangContext({ ...resourcePanelTranslations, ...sidebarContext });
  const route = useLocation().pathname;
  const navigateRoute = useNavigate();
  const setSidebarCollapsed = useSidebarSetCollapsed();
  const [tab, setTab] = resourceNavigationTabStore.use();
  const selectedTab = sourceId || tab !== "resources" ? tab : "decks";

  useEffect(() => {
    if (route === Route.CharacterSheets || route.startsWith(`${Route.CharacterSheets}/`))
      setTab("sheets");
  }, [route, setTab]);

  //------------------------------------------------------------------------------
  // Navigate to Resource Panel
  //------------------------------------------------------------------------------

  const navigateToResourcePanel = useCallback(
    (value: string) => {
      navigateRoute(value);
      if (globalThis.matchMedia?.(smallScreenMediaQuery).matches) {
        setSidebarCollapsed(true);
      }
    },
    [navigateRoute, setSidebarCollapsed],
  );

  const localizedResourcePanels = useMemo(
    () =>
      resourcePanels.map(({ id, items }) => ({
        id,
        items: items.map(({ Icon, modifier, route: value }) => ({
          Icon,
          label: t(value),
          modifier,
          onClick: () => navigateToResourcePanel(value),
          selected: route === value,
          value,
        })),
      })),
    [navigateToResourcePanel, route, t],
  );

  return (
    <VStack align="stretch" flex={1} gap={1} px={2} w="full">
      <Tabs.Root
        css={{ "--tabs-height": "var(--chakra-sizes-8)" }}
        mx={-2}
        onValueChange={({ value }) => {
          const next = resourceNavigationTabSchema.safeParse(value);
          if (next.success) setTab(next.data);
        }}
        size="sm"
        value={selectedTab}
        variant="enclosed"
        w="calc(100% + 1rem)"
      >
        <Tabs.List borderRadius={0} padding={1} w="full">
          <Tabs.Trigger
            borderRadius={0}
            disabled={!sourceId}
            flex={1}
            justifyContent="center"
            value="resources"
          >
            {t("resources")}
          </Tabs.Trigger>
          <Tabs.Trigger borderRadius={0} flex={1} justifyContent="center" value="decks">
            {t("decks")}
          </Tabs.Trigger>
          <Tabs.Trigger borderRadius={0} flex={1} justifyContent="center" value="sheets">
            {t("sheets")}
          </Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="resources">
          <VStack align="stretch" flex={1} gap={0} px={2} w="full">
            {sourceId &&
              localizedResourcePanels.map(({ id, items }) => (
                <SidebarSection id={id} items={items} key={id} title={t(id)} />
              ))}
          </VStack>
        </Tabs.Content>
        <Tabs.Content value="decks">
          <SidebarResourceDecks sourceId={sourceId} />
        </Tabs.Content>
        <Tabs.Content value="sheets">
          <SidebarCharacterSheets onNavigate={navigateToResourcePanel} />
        </Tabs.Content>
      </Tabs.Root>
    </VStack>
  );
}

//------------------------------------------------------------------------------
// Sidebar Context
//------------------------------------------------------------------------------

const sidebarContext = {
  decks: {
    en: "Decks",
    it: "Mazzi",
  },
  resources: {
    en: "Resources",
    it: "Risorse",
  },
  sheets: {
    en: "Sheets",
    it: "Schede",
  },
};
