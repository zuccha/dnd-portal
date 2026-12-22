import { HStack, VStack } from "@chakra-ui/react";
import { HeartIcon, SkullIcon } from "lucide-react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { deathSavesSchema, type DeathSaves } from "~/models/character-sheets/character-sheet";
import type { Palette } from "~/utils/palette";
import SheetBox from "./sheet-box";
import SheetIconCheckbox from "./sheet-icon-checkbox";

//------------------------------------------------------------------------------
// Death Saves Box Props
//------------------------------------------------------------------------------

type DeathSavesBoxProps = {
  deathSaves: DeathSaves;
  onChange: (value: DeathSaves) => void;
  palette: Palette;
};

//------------------------------------------------------------------------------
// Death Saves Box
//------------------------------------------------------------------------------

export default function DeathSavesBox({ deathSaves, onChange, palette }: DeathSavesBoxProps) {
  const { t, ti } = useI18nLangContext(i18nContext);

  function toggle(row: keyof DeathSaves, index: number, checked: boolean) {
    const next: DeathSaves[typeof row] = [...deathSaves[row]];
    next[index] = checked;
    onChange({ ...deathSaves, [row]: next });
  }

  return (
    <SheetBox
      flex="1"
      minW={40}
      reset={{ label: t("reset"), onClick: () => onChange(deathSavesSchema.parse(undefined)) }}
      title={t("title")}
    >
      <VStack gap={1.5}>
        {(["successes", "failures"] as const).map((row) => (
          <HStack key={row} gap={1.5}>
            {deathSaves[row].map((checked, index) => (
              <SheetIconCheckbox
                key={index}
                checked={checked}
                icon={row === "successes" ? HeartIcon : SkullIcon}
                label={ti(row, String(index + 1))}
                onCheckedChange={(value) => toggle(row, index, value)}
                palette={palette}
                size="md"
              />
            ))}
          </HStack>
        ))}
      </VStack>
    </SheetBox>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  failures: { en: "Failure <1>", it: "Fallimento <1>" },
  reset: { en: "Reset death saves", it: "Azzera TS morte" },
  successes: { en: "Success <1>", it: "Successo <1>" },
  title: { en: "Death Saves", it: "TS morte" },
};
