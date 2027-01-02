import { Box, chakra } from "@chakra-ui/react";
import { useState } from "react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { useActiveSourceCatalogue } from "~/models/catalogue/catalogue";
import type { CharacterSheet } from "~/models/character-sheets/character-sheet";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import { equipment } from "~/models/character-sheets/inventory";
import type { Palette } from "~/utils/palette";
import SheetGroupedTable from "../../components/sheet-grouped-table";
import SpellRow from "./spell-row";

//------------------------------------------------------------------------------
// Character Spells Panel Props
//------------------------------------------------------------------------------

type CharacterSpellsPanelProps = {
  inventory: CharacterSheet["inventory"];
  palette: Palette;
  spells: ComputedCharacterSheet["spells"];
};

//------------------------------------------------------------------------------
// Character Spells Panel
//------------------------------------------------------------------------------

export default function CharacterSpellsPanel({
  inventory,
  palette,
  spells,
}: CharacterSpellsPanelProps) {
  const { lang, t, ti } = useI18nLangContext(labels);
  const catalogue = useActiveSourceCatalogue();
  const [expanded, setExpanded] = useState<string>();

  function source(origin: CharacterSpellsPanelProps["spells"][number]["origin"]) {
    switch (origin.kind) {
      case "equipment": {
        const item = inventory.items.find((item) => item.id === origin.id);
        return item && (item.name || equipment(item.equipment_id, catalogue)?.name[lang]);
      }
      case "level":
        return catalogue.character_class.get(origin.class_id)?.name[lang];
      case "base":
      case "default":
        return t("base");
      case "custom":
        return t("custom");
      default: {
        const kind = origin.kind === "option" ? "character_option" : origin.kind;
        return catalogue[kind].get(origin.id)?.name[lang];
      }
    }
  }

  const rows = spells
    .map((grant, index) => {
      const spell = catalogue.spell.get(grant.spell_id);
      return {
        grant,
        id: `${grant.spell_id}:${index}`,
        level: spell?.level ?? -1,
        name: spell?.name[lang] || Object.values(spell?.name ?? {}).find(Boolean) || t("missing"),
        origin: source(grant.origin) || "—",
        spell,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name, lang) || a.origin.localeCompare(b.origin, lang));
  const levels = [...new Set(rows.map((row) => row.level))].sort((a, b) => a - b);
  return (
    <Box overflowX="auto">
      <SheetGroupedTable title={t("spells")} empty={<em>{t("empty")}</em>}>
        {rows.length > 0 &&
          levels.map((level, index) => (
            <chakra.tbody key={level}>
              {index > 0 && (
                <chakra.tr aria-hidden="true">
                  <chakra.td colSpan={7} h={0.5} />
                </chakra.tr>
              )}
              <chakra.tr
                bg="bg.panel"
                borderWidth="thin"
                color="fg.muted"
                fontSize="xs"
                textTransform="uppercase"
                textAlign="start"
              >
                <chakra.th
                  scope="col"
                  textAlign="start"
                  px={3}
                  py={2}
                  fontWeight="bold"
                  color={{ base: palette[800], _dark: palette[100] }}
                >
                  {level < 0
                    ? t("missing")
                    : level === 0
                      ? t("cantrips")
                      : ti("level", String(level))}
                </chakra.th>
                {(
                  [
                    "ability",
                    "casting_time",
                    "",
                    "range",
                    "duration",
                    "",
                    "components",
                    "origin",
                  ] as const
                ).map((key) => (
                  <chakra.th
                    key={key}
                    scope="col"
                    textAlign="start"
                    px={2}
                    py={2}
                    fontWeight="normal"
                  >
                    {t(key)}
                  </chakra.th>
                ))}
              </chakra.tr>
              {rows
                .filter((row) => row.level === level)
                .map(({ grant, id, name, origin, spell }) => (
                  <SpellRow
                    key={id}
                    grant={grant}
                    name={name}
                    origin={origin}
                    palette={palette}
                    resource={spell}
                    expanded={expanded === id}
                    onToggle={() => setExpanded(expanded === id ? undefined : id)}
                  />
                ))}
            </chakra.tbody>
          ))}
      </SheetGroupedTable>
    </Box>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  ability: { en: "Ability", it: "Caratt." },
  base: { en: "Base", it: "Base" },
  cantrips: { en: "Cantrips", it: "Trucchetti" },
  casting_time: { en: "Casting", it: "Lancio" },
  components: { en: "Components", it: "Componenti" },
  custom: { en: "Custom", it: "Personalizzato" },
  duration: { en: "Duration", it: "Durata" },
  empty: { en: "No spells", it: "Nessun incantesimo" },
  level: { en: "Level <1>", it: "Livello <1>" },
  missing: { en: "Unavailable", it: "Non disponibile" },
  origin: { en: "Source", it: "Provenienza" },
  range: { en: "Range", it: "Gittata" },
  spells: { en: "Spells", it: "Incantesimi" },
};
