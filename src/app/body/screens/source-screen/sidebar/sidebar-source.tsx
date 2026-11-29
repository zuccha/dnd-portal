import { Tabs, VStack } from "@chakra-ui/react";
import { useCallback, useMemo } from "react";
import { useLocation, useNavigate } from "react-router";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { resourcePanelTranslations } from "../panels/panel-translations";
import { resourcePanels } from "../panels/panels";
import { smallScreenMediaQuery } from "../responsive-sidebar-default";
import { resourceNavigationTabStore } from "./resource-navigation-state";
import SidebarSection from "./sidebar-section";
import { useSidebarSetCollapsed } from "./sidebar-state";

//------------------------------------------------------------------------------
// Sidebar Source
//------------------------------------------------------------------------------

export default function SidebarSource() {
  const { t } = useI18nLangContext({ ...resourcePanelTranslations, ...sidebarContext });
  const route = useLocation().pathname;
  const navigateRoute = useNavigate();
  const setSidebarCollapsed = useSidebarSetCollapsed();
  const [tab, setTab] = resourceNavigationTabStore.use();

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
        onValueChange={({ value }) => setTab(value as "resources" | "decks")}
        size="sm"
        value={tab}
        variant="enclosed"
        w="calc(100% + 1rem)"
      >
        <Tabs.List borderRadius={0} padding={1} w="full">
          <Tabs.Trigger borderRadius={0} flex={1} justifyContent="center" value="resources">
            {t("resources")}
          </Tabs.Trigger>
          <Tabs.Trigger borderRadius={0} flex={1} justifyContent="center" value="decks">
            {t("decks")}
          </Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="resources">
          <VStack align="stretch" flex={1} gap={0} px={2} w="full">
            {localizedResourcePanels.map(({ id, items }) => (
              <SidebarSection id={id} items={items} key={id} title={t(id)} />
            ))}
          </VStack>
        </Tabs.Content>
        <Tabs.Content value="decks" />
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
};
