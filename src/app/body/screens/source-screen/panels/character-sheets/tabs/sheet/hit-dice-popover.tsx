import { Grid, Text } from "@chakra-ui/react";
import { CircleHelpIcon } from "lucide-react";
import { useMemo } from "react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { CharacterSheetLevel } from "~/models/character-sheets/character-sheet";
import { characterClassStore } from "~/models/resources/character-classes/character-class-store";
import { dieTypes } from "~/models/types/die-type";
import type { Palette } from "~/utils/palette";
import { dieFaceIcons } from "../../components/die-face-icons";
import SheetIconCheckbox from "../../components/sheet-icon-checkbox";
import SheetStatusPopover from "../../components/sheet-status-popover";

//------------------------------------------------------------------------------
// Hit Dice Popover Props
//------------------------------------------------------------------------------

type HitDicePopoverProps = {
  levels: CharacterSheetLevel[];
  onChange: (levels: CharacterSheetLevel[]) => void;
  palette: Palette;
};

//------------------------------------------------------------------------------
// Hit Dice Popover
//------------------------------------------------------------------------------

export default function HitDicePopover({ levels, onChange, palette }: HitDicePopoverProps) {
  const { t, ti } = useI18nLangContext(i18nContext);
  const ids = useMemo(() => [...new Set(levels.map(({ class_id }) => class_id))], [levels]);
  const classes = useCharacterClasses(ids);
  const size = levels.length <= 8 ? "md" : levels.length <= 12 ? "sm" : "xs";
  const dice = levels.map(({ class_id, hit_die_spent }, index) => ({
    die: classes.find((entry) => entry.id === class_id)?.hit_point_die,
    index,
    spent: hit_die_spent,
  }));
  const available = dice.filter(({ spent }) => !spent).length;
  const title = t("title");
  if (!dice.length) return <Text fontSize="sm">0/0 {title}</Text>;

  return (
    <SheetStatusPopover
      fontSize="xs"
      summary={`${available}/${dice.length} ${title}`}
      title={title}
      width="max-content"
    >
      <Grid gap={1.5} templateColumns={`repeat(${Math.min(dice.length, 5)}, max-content)`}>
        {[...dieTypes, undefined].map((type) =>
          dice
            .filter(({ die }) => die === type)
            .map(({ die, index, spent }) => (
              <SheetIconCheckbox
                key={index}
                checked={spent}
                icon={die ? dieFaceIcons[die] : CircleHelpIcon}
                label={ti("die", die ?? t("missing"), String(index + 1))}
                onCheckedChange={(checked) =>
                  onChange(
                    levels.map((level, i) =>
                      i === index ? { ...level, hit_die_spent: checked } : level,
                    ),
                  )
                }
                palette={palette}
                size={size}
              />
            )),
        )}
      </Grid>
    </SheetStatusPopover>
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
  title: { en: "Hit Dice", it: "Dadi Vita" },
};
