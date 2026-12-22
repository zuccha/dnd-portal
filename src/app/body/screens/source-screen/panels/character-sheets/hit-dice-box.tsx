import { Grid, useToken } from "@chakra-ui/react";
import { useMemo } from "react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { CharacterSheetLevel } from "~/models/character-sheets/character-sheet";
import { characterClassStore } from "~/models/resources/character-classes/character-class-store";
import { dieTypes } from "~/models/types/die-type";
import type { Palette } from "~/utils/palette";
import { dieFaceIcons } from "./die-face-icons";
import SheetBox from "./sheet-box";
import SheetIconCheckbox from "./sheet-icon-checkbox";
import { sheetIconCheckboxSizes } from "./sheet-icon-checkbox-sizes";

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
  const [columnWidth] = useToken("sizes", [String(sheetIconCheckboxSizes[size].control)]);
  const dice = levels.map(({ class_id, hit_die_spent }, index) => ({
    die: classes.find((entry) => entry.id === class_id)?.hit_point_die,
    index,
    spent: hit_die_spent,
  }));
  dice.sort((a, b) => dieTypes.indexOf(a.die ?? "d20") - dieTypes.indexOf(b.die ?? "d20"));

  function setSpent(spent: boolean, index?: number) {
    onChange(
      levels.map((level, i) =>
        index === undefined || index === i ? { ...level, hit_die_spent: spent } : level,
      ),
    );
  }

  return (
    <SheetBox
      flex="1"
      minW={40}
      reset={{ label: t("reset"), onClick: () => setSpent(false) }}
      title={t("title")}
    >
      <Grid
        gap={1.5}
        justifyContent="center"
        px={levels.length <= 12 ? undefined : 2}
        templateColumns={`repeat(auto-fit, ${columnWidth})`}
        textAlign="center"
      >
        {dice.length === 0 && "-"}
        {dice.map(({ die, index, spent }) =>
          die ? (
            <SheetIconCheckbox
              key={index}
              checked={spent}
              icon={dieFaceIcons[die]}
              label={ti("die", die, String(index + 1))}
              onCheckedChange={(checked) => setSpent(checked, index)}
              palette={palette}
              size={size}
            />
          ) : (
            <span key={index} title={t("missing")}>
              -
            </span>
          ),
        )}
      </Grid>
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
  reset: { en: "Reset Hit Dice", it: "Ripristina Dadi Vita" },
  title: { en: "Hit Dice", it: "Dadi Vita" },
};
