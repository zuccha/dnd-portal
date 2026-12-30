import { Tabs } from "@chakra-ui/react";
import { z } from "zod";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { ChoiceIssue } from "~/models/character-sheets/choices/issues";
import { createLocalStore } from "~/store/local-store";
import type { Palette } from "~/utils/palette";
import ChoiceWarning from "./components/choice-warning";
import type { ReactNode } from "react";

//------------------------------------------------------------------------------
// Character Tabs Props
//------------------------------------------------------------------------------

type CharacterTabsProps = {
  issues: ChoiceIssue[];
  palette: Palette;
  panels: Partial<Record<(typeof tabs)[number], ReactNode>>;
};

//------------------------------------------------------------------------------
// Character Tabs
//------------------------------------------------------------------------------

export default function CharacterTabs({ issues, palette, panels }: CharacterTabsProps) {
  const { t } = useI18nLangContext(i18nContext);
  const [selectedTab, setSelectedTab] = useSelectedTab();
  const accent = { base: palette[800], _dark: palette[100] };

  return (
    <Tabs.Root
      value={selectedTab}
      onValueChange={({ value }) => setSelectedTab(tabSchema.parse(value))}
      size="sm"
      variant="plain"
    >
      <Tabs.List borderBottomWidth="thin" display="flex" gap={0.5} overflowX="auto">
        {tabs.map((tab) => (
          <Tabs.Trigger
            key={tab}
            value={tab}
            borderBottomColor="transparent"
            borderBottomWidth={2}
            borderRadius="none"
            color="fg.muted"
            flexShrink={0}
            fontSize="sm"
            fontWeight="semibold"
            px={3.5}
            whiteSpace="nowrap"
            _hover={{ color: "fg" }}
            _selected={{ borderBottomColor: accent, color: accent, _hover: { color: accent } }}
          >
            {t(tab)}
            {tab === "origins" && (
              <ChoiceWarning summary issues={issues.filter((i) => i.origin !== "feat")} />
            )}
            {tab === "capabilities" && (
              <ChoiceWarning summary issues={issues.filter((i) => i.path)} />
            )}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {tabs.map((tab) => (
        <Tabs.Content key={tab} value={tab}>
          {panels[tab]}
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
}

//------------------------------------------------------------------------------
// Character Tabs
//------------------------------------------------------------------------------

const tabs = [
  "sheet",
  "origins",
  "capabilities",
  "spells",
  "inventory",
  "companions",
  "notes",
] as const;

//------------------------------------------------------------------------------
// Selected Tab
//------------------------------------------------------------------------------

const tabSchema = z.enum(tabs);
const { use: useSelectedTab } = createLocalStore("character-sheets.tab", "sheet", tabSchema.parse);

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  capabilities: { en: "Capabilities", it: "Capacità" },
  companions: { en: "Companions", it: "Compagni" },
  inventory: { en: "Inventory", it: "Inventario" },
  notes: { en: "Notes", it: "Note" },
  origins: { en: "Origins", it: "Origini" },
  sheet: { en: "Sheet", it: "Scheda" },
  spells: { en: "Spells", it: "Incantesimi" },
};
