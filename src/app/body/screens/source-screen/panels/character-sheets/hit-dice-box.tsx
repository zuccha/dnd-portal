import { Grid, HStack, Text } from "@chakra-ui/react";
import { Fragment, useMemo } from "react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { CharacterSheetLevel } from "~/models/character-sheets/character-sheet";
import { characterClassStore } from "~/models/resources/character-classes/character-class-store";
import { dieTypes } from "~/models/types/die-type";
import type { Palette } from "~/utils/palette";
import { dieFaceIcons } from "./die-face-icons";
import SheetBox from "./sheet-box";
import SheetIconCheckbox from "./sheet-icon-checkbox";
import SheetStatusPopover from "./sheet-status-popover";

//------------------------------------------------------------------------------
// Hit Dice Box Props
//------------------------------------------------------------------------------

type HitDiceBoxProps = {
  levels: CharacterSheetLevel[];
  onChange: (levels: CharacterSheetLevel[]) => void;
  palette: Palette;
};

//------------------------------------------------------------------------------
// Hit Dice Box
//------------------------------------------------------------------------------

export default function HitDiceBox({ levels, onChange, palette }: HitDiceBoxProps) {
  const { t, ti } = useI18nLangContext(i18nContext);
  const ids = useMemo(() => [...new Set(levels.map(({ class_id }) => class_id))], [levels]);
  const classes = useCharacterClasses(ids);
  const size = levels.length <= 8 ? "md" : levels.length <= 12 ? "sm" : "xs";
  const dice = levels.map(({ class_id, hit_die_spent }, index) => ({
    die: classes.find((entry) => entry.id === class_id)?.hit_point_die,
    index,
    spent: hit_die_spent,
  }));
  const groups = [...dieTypes, undefined]
    .map((die) => ({ die, entries: dice.filter((entry) => entry.die === die) }))
    .filter(({ entries }) => entries.length > 0);

  function setSpent(spent: boolean, indices: number[]) {
    onChange(
      levels.map((level, i) => (indices.includes(i) ? { ...level, hit_die_spent: spent } : level)),
    );
  }

  return (
    <SheetBox
      flexBasis={40}
      flexGrow={1}
      reset={{
        label: t("reset_all"),
        onClick: () =>
          setSpent(
            false,
            dice.map(({ index }) => index),
          ),
      }}
      title={t("title")}
    >
      <HStack gap={1} justify="center" wrap="wrap">
        {groups.length === 0 && <Text fontSize="sm">-</Text>}
        {groups.map(({ die, entries }, groupIndex) => {
          const available = entries.filter(({ spent }) => !spent).length;
          const summary = `${available}/${entries.length} ${die ?? "?"}`;
          return (
            <Fragment key={die ?? "missing"}>
              {groupIndex > 0 && (
                <Text as="span" aria-hidden color="fg.muted">
                  ·
                </Text>
              )}
              {!die ? (
                <Text fontSize="sm" title={t("missing")}>
                  {summary}
                </Text>
              ) : (
                <SheetStatusPopover
                  summary={summary}
                  title={`${t("title")} ${die}`}
                  width="max-content"
                >
                  <Grid
                    gap={1.5}
                    templateColumns={`repeat(${Math.min(entries.length, 5)}, max-content)`}
                  >
                    {entries.map(({ index, spent }) => (
                      <SheetIconCheckbox
                        key={index}
                        checked={spent}
                        icon={dieFaceIcons[die]}
                        label={ti("die", die, String(index + 1))}
                        onCheckedChange={(checked) => setSpent(checked, [index])}
                        palette={palette}
                        size={size}
                      />
                    ))}
                  </Grid>
                </SheetStatusPopover>
              )}
            </Fragment>
          );
        })}
      </HStack>
    </SheetBox>
  );
}

//------------------------------------------------------------------------------
// Class Resources
//------------------------------------------------------------------------------

const { useResources: useCharacterClasses } = characterClassStore;

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  die: { en: "Hit Die <1> (level <2>)", it: "Dado Vita <1> (livello <2>)" },
  missing: { en: "Missing class", it: "Classe mancante" },
  reset_all: { en: "Reset all Hit Dice", it: "Ripristina tutti i Dadi Vita" },
  title: { en: "Hit Dice", it: "Dadi Vita" },
};
